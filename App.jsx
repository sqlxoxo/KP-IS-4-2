import React, { useState, useEffect } from 'react';
import './App.css'; // Містить стилі для класів .dark, .light, .compact, тощо

function App() {
  const userId = 1; // Статичний ID користувача для демонстрації
  const [uiConfig, setUiConfig] = useState({
    theme_settings: { theme: 'light' },
    layout_structure: { sidebar: true, density: 'normal' }
  });
  const [misclickCount, setMisclickCount] = useState(0);

  // 1. Завантаження конфігурації UI при старті системи
  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/ui-config/${userId}`)
      .then(res => res.json())
      .then(data => setUiConfig(data));
  }, []);

  // 2. Функція відправки логів активності на Backend
  const sendActivityLog = async (eventType, eventData) => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          event_type: eventType,
          event_data: eventData
        })
      });
      const data = await response.json();
      if (data.action === "ui_update_required") {
        setUiConfig(data.new_configuration); // Динамічно оновлюємо інтерфейс
      }
    } catch (error) {
      console.error("Tracking error:", error);
    }
  };

  // 3. Перехоплення помилкових кліків поза кнопками (для аналізу щільності)
  const handleContainerClick = (e) => {
    if (e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') {
      const newCount = misclickCount + 1;
      setMisclickCount(newCount);
      sendActivityLog("misclick", { count: newCount, target: e.target.className });
    }
  };

  // 4. Трекінг зміни розмірів вікна (Адаптивність пристрою)
  useEffect(() => {
    const handleResize = () => {
      sendActivityLog("screen_resize", { width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div 
      className={`app-container ${uiConfig.theme_settings.theme} density-${uiConfig.layout_structure.density}`}
      onClick={handleContainerClick}
    >
      <header className="app-header">
        <h1>Інформаційна система з адаптивним UI/UX</h1>
        <p>Поточна тема: <strong>{uiConfig.theme_settings.theme.toUpperCase()}</strong></p>
      </header>

      <div className="main-layout">
        {uiConfig.layout_structure.sidebar && (
          <aside className="sidebar">
            <nav>
              <ul>
                <li><a href="#dashboard">📊 Головна панель</a></li>
                <li><a href="#profile">👤 Профіль користувача</a></li>
                <li><a href="#settings">⚙️ Налаштування системи</a></li>
              </ul>
            </nav>
          </aside>
        )}

        <main className="content-area">
          <div className="card">
            <h3>Операційний модуль системи</h3>
            <p>Цей блок змінює свої відступи динамічно, якщо зафіксовано серію промахів мишкою.</p>
            <p>Кількість кліків повз елементи керування: <span className="warning-text">{misclickCount}</span></p>
            <button 
              className="btn-primary" 
              onClick={() => sendActivityLog("button_click", { button_id: "submit_main" })}
            >
              Цільова кнопка дії
            </button>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
