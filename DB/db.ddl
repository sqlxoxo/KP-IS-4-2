-- Створення таблиці користувачів
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Створення таблиці конфігурацій інтерфейсу
CREATE TABLE ui_configs (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    theme_settings JSONB NOT NULL DEFAULT '{"theme": "light", "font_size": "medium"}',
    layout_structure JSONB NOT NULL DEFAULT '{"sidebar": true, "density": "normal"}',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Створення таблиці логів активності (метрики трекінгу)
CREATE TABLE activity_logs (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    event_data JSONB NOT NULL,
    triggered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Створення індексу для швидкого пошуку логів конкретного користувача
CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
-- Створення індексу для швидкого аналізу JSONB даних адаптаційним контуром
CREATE INDEX idx_ui_configs_jsonb ON ui_configs USING gin (theme_settings);
