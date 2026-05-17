from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any
import datetime

app = FastAPI(title="Intelligent UI/UX Adaptation Engine")

# Налаштування CORS для взаємодії з React-frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Схеми валідації даних (Pydantic)
class ActivityLogSchema(BaseModel):
    user_id: int
    event_type: str
    event_data: Dict[str, Any]

class UIConfigSchema(BaseModel):
    user_id: int
    theme_settings: Dict[str, Any]
    layout_structure: Dict[str, Any]

# Імітація бази даних для демонстрації архітектури процесу адаптації
mock_db_configs = {
    1: {"theme_settings": {"theme": "light"}, "layout_structure": {"sidebar": True, "density": "normal"}}
}

# Вбудований адаптаційний алгоритм (Евристичний контур)
def analyze_behavior_and_adapt(user_id: int, event: ActivityLogSchema) -> Dict[str, Any]:
    current_config = mock_db_configs.get(user_id, {"theme_settings": {"theme": "light"}, "layout_structure": {"sidebar": True, "density": "normal"}})
    
    # Сценарій 1: Адаптація теми за нічною активністю користувача
    if event.event_type == "page_view":
        current_hour = datetime.datetime.now().hour
        if current_hour >= 20 or current_hour <= 6:
            current_config["theme_settings"]["theme"] = "dark"
            
    # Сценарій 2: Адаптація щільності інтерфейсу за частотою помилкових кліків
    if event.event_type == "misclick" and event.event_data.get("count", 0) > 3:
        # Якщо користувач часто промахується, робимо інтерфейс менш щільним (збільшуємо відступи)
        current_config["layout_structure"]["density"] = "compact_disabled_large_paddings"
        
    # Сценарій 3: Динамічне приховування бічного меню (якщо екран малий або користувач не клікає туди)
    if event.event_type == "screen_resize" and event.event_data.get("width", 1200) < 768:
        current_config["layout_structure"]["sidebar"] = False

    mock_db_configs[user_id] = current_config
    return current_config

# Endpoint 1: Отримання поточної конфігурації інтерфейсу
@app.get("/api/ui-config/{user_id}")
async def get_ui_config(user_id: int):
    if user_id not in mock_db_configs:
        return mock_db_configs[1]
    return mock_db_configs[user_id]

# Endpoint 2: Збір логів активності та запуск динамічної адаптації
@app.post("/api/track")
async def track_user_activity(log: ActivityLogSchema):
    # 1. Запис в БД (імітація)
    print(f"Log received: User {log.user_id} triggered {log.event_type}")
    
    # 2. Передача логу в адаптаційний контур
    updated_config = analyze_behavior_and_adapt(log.user_id, log)
    
    # 3. Повернення нового стану інтерфейсу клієнту
    return {
        "status": "success",
        "action": "ui_update_required",
        "new_configuration": updated_config
    }
