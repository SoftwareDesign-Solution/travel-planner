import './styles.css';
import { PiniaColada } from '@pinia/colada';
import { createPinia } from 'pinia';
import { createApp } from 'vue';

import App from './app/App.vue';

const app = createApp(App);

// Pinia for state management
app.use(createPinia());

// Pinia Colada
app.use(PiniaColada, {
    queryOptions: {
        staleTime: 0,
    },
    mutationOptions: {
        // add global mutation options here
    },
    plugins: [
    // add Pinia Colada plugins here
  ]
});

app.mount('#root');
