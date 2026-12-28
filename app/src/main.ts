import {createApp} from 'vue';
import {router} from './router';

import App from './App.vue';
import {useTheme} from "@/core/composable/theme/useTheme";

import '@fortawesome/fontawesome-free/css/fontawesome.css';
import '@/assets/font-awesome.css';
import 'bulma/css/bulma.css';
import '@/assets/bulma/root-custom.css'
import '@/pcm/design.css'

useTheme().applyTheme()

const app = createApp(App)

app
  .use(router)

app.mount('#app')
