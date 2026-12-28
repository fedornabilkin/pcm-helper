import {computed, ref} from 'vue'

const designs = [
  {id: 'classic', label: 'Классика', icon: 'fa-table-cells-large', title: 'Исходное оформление', example: ''},
  {id: 'logic', label: 'Логик', icon: 'fa-chart-column', title: 'Мысли и факты', example: 'Какие данные у нас есть и сколько времени займёт проверка?'},
  {id: 'persistent', label: 'Упорный', icon: 'fa-scale-balanced', title: 'Мнение', example: 'Что для вас особенно важно в этом решении?'},
  {id: 'soulful', label: 'Душевный', icon: 'fa-heart', title: 'Эмоции', example: 'Я рад нашей встрече. Как ты себя чувствуешь?'},
  {id: 'dreamer', label: 'Мечтатель', icon: 'fa-cloud-moon', title: 'Воображаемые действия', example: 'Представь, что всё получилось. Как выглядит этот день?'},
  {id: 'rebel', label: 'Бунтарь', icon: 'fa-face-grin-stars', title: 'Реакция', example: 'Ого! А что, если попробовать наоборот?'},
  {id: 'activist', label: 'Деятель', icon: 'fa-bolt', title: 'Действия', example: 'Давай проверим идею прямо сейчас. С чего начнём?'},
] as const

type Design = typeof designs[number]['id']
const key = 'pcm-helper-design'

function initialDesign(): Design {
  try {
    const saved = localStorage.getItem(key)
    return designs.find(item => item.id === saved)?.id ?? 'classic'
  } catch {
    return 'classic'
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

const selected = computed(() => designs.find(item => item.id === design.value) ?? designs[0])

export const useDesign = () => ({design, designs, selected, selectDesign})
