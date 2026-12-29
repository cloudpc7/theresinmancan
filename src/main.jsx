import { StrictMode } from 'react';
import { Provider } from 'react-redux';
import { store } from './store/store.js';
import App from './App.jsx';
import { mountApp } from './utils/mountApp.js';
import './theme/global.css';

mountApp(
  document.getElementById('root'),
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);
