import { Message } from 'element-ui'

const normalize = (text) => String(text == null ? '' : text).replace(/\s+/g, ' ').trim()

const isVisible = (el) => !!el && el.getClientRects().length > 0

function collectMessages(data) {
    const source = data && data.errors && typeof data.errors === 'object' ? data.errors : data
    if (!source || typeof source !== 'object' || Array.isArray(source)) return []

    const messages = []
    Object.keys(source).forEach((key) => {
        const value = source[key]
        const list = Array.isArray(value) ? value : []
        list.forEach((text) => {
            if (typeof text === 'string' && normalize(text)) messages.push(normalize(text))
        })
    })
    return [...new Set(messages)]
}

function scopeRoot() {
    const open = [...document.querySelectorAll('.el-dialog__wrapper, .el-drawer__wrapper')].filter(isVisible)
    if (!open.length) return document.body
    const zIndex = (el) => parseInt(getComputedStyle(el).zIndex, 10) || 0
    return open.reduce((top, el) => (zIndex(el) >= zIndex(top) ? el : top))
}

const POPUPS = '.el-message, .el-notification, .el-message-box__wrapper, .swal2-container'

function findRenderedMessages(root, messages) {
    const found = new Map(messages.map((message) => [message, []]))
    const roots = [root]
    if (root !== document.body) roots.push(...document.querySelectorAll(POPUPS))
    roots.forEach((current) => {
        const walker = document.createTreeWalker(current, NodeFilter.SHOW_TEXT)
        let node
        while ((node = walker.nextNode())) {
            const text = normalize(node.data)
            if (text && found.has(text) && node.parentElement) found.get(text).push(node.parentElement)
        }
    })
    return found
}

function tabHeader(tabsEl, paneName) {
    if (!tabsEl) return null
    const id = `tab-${paneName}`
    return [...tabsEl.querySelectorAll(':scope > .el-tabs__header [id]')].find((el) => el.id === id) || null
}

function sectionLabel(section) {
    const isTab = section.classList.contains('el-tab-pane')
    const header = isTab
        ? tabHeader(section.closest('.el-tabs'), (section.id || '').replace(/^pane-/, ''))
        : section.parentElement && section.parentElement.querySelector('.el-collapse-item__header')
    if (!isVisible(header)) return null
    return { text: normalize(header.textContent) || 'sin título', kind: isTab ? 'tab' : 'section' }
}

function hiddenSectionLabel(el) {
    let section = null
    for (let node = el; node && node !== document.body; node = node.parentElement) {
        const isSection = node.classList.contains('el-tab-pane') || node.classList.contains('el-collapse-item__wrap')
        if (isSection && getComputedStyle(node).display === 'none') section = node
    }
    return section ? sectionLabel(section) : null
}

function findTabsInstance(el) {
    const queue = el.__vue__ ? [el.__vue__] : []
    while (queue.length) {
        const vm = queue.shift()
        if (vm.$options.name === 'ElTabs' && vm.$el === el) return vm
        queue.push(...vm.$children.filter((child) => child.$el === el || child.$el.contains(el)))
    }
    return null
}

function vnodesHaveText(vnodes, message) {
    return (vnodes || []).some((vnode) => {
        if (!vnode) return false
        if (vnode.text && normalize(vnode.text) === message) return true
        const domProps = vnode.data && vnode.data.domProps
        if (domProps && (normalize(domProps.textContent) === message || normalize(domProps.innerText) === message)) return true
        const slotChildren = vnode.componentOptions && vnode.componentOptions.children
        return vnodesHaveText(vnode.children, message) || vnodesHaveText(slotChildren, message)
    })
}

function unrenderedPaneLabel(root, message) {
    const tabsList = [...root.querySelectorAll('.el-tabs')]
    for (const tabsEl of tabsList) {
        const tabs = findTabsInstance(tabsEl)
        if (!tabs || !Array.isArray(tabs.panes)) continue
        for (const pane of tabs.panes) {
            if (!pane || (pane.$el && pane.$el.nodeType === 1)) continue
            if (!vnodesHaveText(pane.$slots.default, message)) continue
            const header = tabHeader(tabsEl, pane.paneName)
            if (!isVisible(header)) continue
            return { text: normalize(header.textContent) || normalize(pane.label) || 'sin título', kind: 'tab' }
        }
    }
    return null
}

function joinLabels(labels) {
    const quoted = labels.map((label) => `«${label}»`)
    if (quoted.length === 1) return quoted[0]
    return `${quoted.slice(0, -1).join(', ')} y ${quoted[quoted.length - 1]}`
}

function buildNotice(messages) {
    const root = scopeRoot()
    const rendered = findRenderedMessages(root, messages)
    const labels = []
    const hiddenMessages = []
    const missing = []
    let anyVisible = false

    messages.forEach((message) => {
        const elements = rendered.get(message)
        if (elements.some(isVisible)) {
            anyVisible = true
            return
        }
        const label = elements.map(hiddenSectionLabel).find(Boolean) || unrenderedPaneLabel(root, message)
        if (label) {
            if (!labels.some((item) => item.text === label.text)) labels.push(label)
            hiddenMessages.push(message)
        } else {
            missing.push(message)
        }
    })

    if (labels.length) {
        const names = joinLabels(labels.map((item) => item.text))
        const kinds = [...new Set(labels.map((item) => item.kind))]
        const plural = labels.length > 1
        let where = names
        if (kinds.length === 1 && kinds[0] === 'tab') where = `${plural ? 'las pestañas' : 'la pestaña'} ${names}`
        if (kinds.length === 1 && kinds[0] === 'section') where = `${plural ? 'las secciones' : 'la sección'} ${names}`
        if (hiddenMessages.length === 1) return `Revisa ${where}: ${hiddenMessages[0]}`
        return `Revisa ${where}: hay campos con error.`
    }
    if (!anyVisible && missing.length) return missing[0]
    return null
}

export function notifyHiddenErrors(error) {
    const response = error && error.response
    if (!response || response.status !== 422) return

    const messages = collectMessages(response.data)
    if (!messages.length) return

    setTimeout(() => {
        const notice = buildNotice(messages)
        if (notice) {
            Message({ type: 'warning', message: notice, duration: 6000, showClose: true })
        }
    }, 150)
}
