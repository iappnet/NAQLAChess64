import {createRoot} from 'react-dom/client';
import {initLocale} from '../../../packages/localization/src/index.ts';
import {loadPreferences,restorePreferences} from './preferences.ts';
import {App} from './App.tsx';
import './style.css';
void initLocale(loadPreferences().locale).then(()=>{createRoot(document.getElementById('root')!).render(<App/>);void restorePreferences();});
