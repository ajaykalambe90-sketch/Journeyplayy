import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'
import { easeOut } from './motion'

/** <option> children → [{ value, label, disabled }], so call sites can keep writing them. */
function optionsFromChildren(children) {
  return Children.toArray(children)
    .filter((child) => isValidElement(child) && child.type === 'option')
    .map((child) => ({
      value: String(child.props.value ?? ''),
      label: Children.toArray(child.props.children).join(''),
      disabled: Boolean(child.props.disabled),
    }))
}

const MENU_MAX_HEIGHT = 288
const GAP = 6

/**
 * Glass listbox in place of a native <select>: same shape and props
 * (value / onChange / disabled / aria-*), but the open list is ours, so it can
 * be frosted, positioned against the viewport and driven by the keyboard.
 */
export function Select({
  value,
  onChange,
  options,
  children,
  className = '',
  disabled = false,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
  ...rest
}) {
  const list = useMemo(
    () =>
      options
        ? options.map((option) => ({
            value: String(option.value ?? ''),
            label: option.label,
            disabled: Boolean(option.disabled),
          }))
        : optionsFromChildren(children),
    [options, children],
  )

  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const [box, setBox] = useState(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const typed = useRef({ text: '', timer: null })
  const listId = useId()

  const selectedIndex = list.findIndex((option) => option.value === String(value ?? ''))
  const selected = selectedIndex >= 0 ? list[selectedIndex] : null

  const position = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const width = Math.max(rect.width, 176)
    const below = window.innerHeight - rect.bottom - GAP - 8
    const above = rect.top - GAP - 8
    const flip = below < Math.min(MENU_MAX_HEIGHT, 180) && above > below
    setBox({
      left: Math.min(Math.max(8, rect.left), Math.max(8, window.innerWidth - width - 8)),
      width,
      ...(flip
        ? { bottom: window.innerHeight - rect.top + GAP, maxHeight: Math.min(MENU_MAX_HEIGHT, above) }
        : { top: rect.bottom + GAP, maxHeight: Math.min(MENU_MAX_HEIGHT, below) }),
    })
  }, [])

  const close = useCallback((refocus = false) => {
    setOpen(false)
    if (refocus) triggerRef.current?.focus()
  }, [])

  const openMenu = useCallback(() => {
    if (disabled) return
    position()
    setActive(selectedIndex >= 0 ? selectedIndex : list.findIndex((o) => !o.disabled))
    setOpen(true)
  }, [disabled, list, position, selectedIndex])

  const commit = useCallback(
    (option) => {
      if (!option || option.disabled) return
      onChange?.(option.value)
      close(true)
    },
    [close, onChange],
  )

  useEffect(() => {
    if (!open) return undefined

    const onPointerDown = (event) => {
      if (
        triggerRef.current?.contains(event.target) ||
        menuRef.current?.contains(event.target)
      ) {
        return
      }
      setOpen(false)
    }
    const onReflow = () => position()

    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('scroll', onReflow, true)
    window.addEventListener('resize', onReflow)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('scroll', onReflow, true)
      window.removeEventListener('resize', onReflow)
    }
  }, [open, position])

  // Keep the highlighted row visible while arrowing through a long list.
  useEffect(() => {
    if (!open) return
    const row = menuRef.current?.querySelector(`[data-index="${active}"]`)
    row?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const move = (step) => {
    if (!list.length) return
    let index = active
    for (let i = 0; i < list.length; i += 1) {
      index = (index + step + list.length) % list.length
      if (!list[index].disabled) break
    }
    setActive(index)
  }

  const typeahead = (key) => {
    const state = typed.current
    state.text += key.toLowerCase()
    clearTimeout(state.timer)
    state.timer = setTimeout(() => {
      state.text = ''
    }, 600)
    const index = list.findIndex(
      (option) => !option.disabled && option.label.toLowerCase().startsWith(state.text),
    )
    if (index === -1) return
    if (!open) {
      openMenu()
      setActive(index)
      return
    }
    setActive(index)
  }

  const onKeyDown = (event) => {
    if (disabled) return
    const { key } = event

    if (key === 'Tab') {
      setOpen(false)
      return
    }
    if (key === 'Escape') {
      if (open) {
        event.preventDefault()
        close(true)
      }
      return
    }
    if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault()
      if (open) move(key === 'ArrowDown' ? 1 : -1)
      else openMenu()
      return
    }
    if (key === 'Home' || key === 'End') {
      if (!open) return
      event.preventDefault()
      setActive(key === 'Home' ? 0 : list.length - 1)
      return
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault()
      if (open) commit(list[active])
      else openMenu()
      return
    }
    if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      typeahead(key)
    }
  }

  return (
    <>
      <button
        {...rest}
        ref={triggerRef}
        type="button"
        className={`select select-trigger ${className}`.trim()}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        disabled={disabled}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onKeyDown}
      >
        <span className={`select-value ${selected ? '' : 'is-placeholder'}`.trim()}>
          {selected ? selected.label : list[0]?.label || 'Select'}
        </span>
        <ChevronDown size={15} className="select-chevron" aria-hidden="true" />
      </button>

      {createPortal(
        <AnimatePresence>
          {open && box ? (
            <motion.ul
              key="listbox"
              id={listId}
              ref={menuRef}
              role="listbox"
              aria-label={ariaLabel}
              aria-activedescendant={`${listId}-option-${active}`}
              tabIndex={-1}
              className="listbox"
              initial={{ opacity: 0, y: box.bottom !== undefined ? 5 : -5, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: box.bottom !== undefined ? 5 : -5, scale: 0.985 }}
              transition={{ duration: 0.14, ease: easeOut }}
              style={{
                left: box.left,
                width: box.width,
                maxHeight: box.maxHeight,
                transformOrigin: box.bottom !== undefined ? 'center bottom' : 'center top',
                ...(box.top !== undefined ? { top: box.top } : { bottom: box.bottom }),
              }}
            >
              {list.map((option, index) => (
                <li key={option.value || `option-${index}`}>
                  <button
                    id={`${listId}-option-${index}`}
                    data-index={index}
                    type="button"
                    role="option"
                    aria-selected={option.value === String(value ?? '')}
                    disabled={option.disabled}
                    className={`listbox-option ${index === active ? 'is-active' : ''}`.trim()}
                    onMouseEnter={() => !option.disabled && setActive(index)}
                    onClick={() => commit(option)}
                  >
                    <span>{option.label}</span>
                    {option.value === String(value ?? '') ? (
                      <Check size={14} aria-hidden="true" />
                    ) : null}
                  </button>
                </li>
              ))}
            </motion.ul>
          ) : null}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
