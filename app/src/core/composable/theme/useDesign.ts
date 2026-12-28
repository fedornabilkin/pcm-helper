import {ref} from 'vue'

const designs = [
  {id: 'air', label: 'Воздух', icon: 'fa-wind'},
  {id: 'paper', label: 'Бумага', icon: 'fa-book-open'},
  {id: 'line', label: 'Контур', icon: 'fa-border-all'},
] as const

type Design = typeof designs[number]['id']
const key = 'pcm-helper-design'

function initialDesign(): Design {
  try {
    const saved = localStorage.getItem(key)
    return designs.find(item => item.id === saved)?.id ?? 'air'
  } catch {
    return 'air'
  }
}

const design = ref(initialDesign())

function selectDesign(value: Design) {
  design.value = value
  try {
    localStorage.setItem(key, value)
  } catch {
    // Выбор остаётся доступен до перезагрузки страницы.
  }
}

export const useDesign = () => ({design, designs, selectDesign})
