// Misma lista que App\Support\CollapsibleModules.
// Solo estos módulos se desmarcan cuando no queda ningún submódulo.
const collapsibleModuleValues = [
    'preventa',
    'documents',
    'purchases',
    'persons',
    'items',
    'finance',
    'guia',
    'comprobante',
    'advanced',
    'hotels',
    'digemid',
    'documentary-procedure',
    'configuration',
    'cuenta',
    'establishments',
]

export function dropParentsWithoutChildren(element) {
    if (!element || !element.store || !element.store.root) return

    const checked = element.getCheckedKeys()
    const isChecked = (id) => checked.some(key => key == id)

    element.store.root.childNodes.forEach(parent => {
        const children = parent.data && parent.data.childrens ? parent.data.childrens : []
        if (!children.length || !isChecked(parent.data.id)) return
        if (!collapsibleModuleValues.includes(parent.data.value)) return

        const anyChild = children.some(child => isChecked(child.id))
        if (!anyChild) {
            element.setChecked(parent.data.id, false)
        }
    })
}
