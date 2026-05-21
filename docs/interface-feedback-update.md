# Обновление интерфейса по замечаниям

В проект внесены правки по общей концепции «Мой Ресурс», кабинету жильца, кабинету сотрудника УК/РСО и панели администратора.

## Что изменено

1. Вертикальное левое меню заменено на горизонтальную верхнюю панель навигации.
2. Переключатель языков перенесён в верхнюю панель.
3. Добавлен английский язык: RU / KG / EN.
4. В верхней панели и контактах УК добавлен WhatsApp: +996 555 000 000.
5. Для жильца добавлены разделы «Платежи и квитанции», «Моя квартира», «Заявки», «Контакты УК».
6. Для жильца добавлен вход по телефону и паролю, а также вход по лицевому счёту и коду из квитанции.
7. Регистрация жильца теперь создаёт заявку на привязку квартиры и требует подтверждения администратора.
8. Пиковое потребление у жильца отображается только как текстовое уведомление с рекомендацией экономии.
9. Графики у жильца полностью скрыты.
10. Графики потребления оставлены только в кабинете сотрудника УК/РСО.
11. Из кабинета администратора графики потребления убраны. Администратор работает с таблицами, пользователями, тарифами, загрузками и сводными отчётами.
12. В кабинете сотрудника данные жильцов обезличены. Сотрудник видит номер квартиры, адрес, площадь, количество проживающих и показания.
13. Сотрудник не может менять тарифы и системные настройки.
14. В админ-панель добавлены статусы регистрации жильцов: ожидает подтверждения, подтверждён, заблокирован.
15. Администратор может подтвердить регистрацию, заблокировать кабинет или активировать его повторно.
16. Логика приложения расширена на пять ресурсов: холодная вода, горячая вода, электроэнергия, газ и отопление.

## Файлы, где внесены основные изменения

- `frontend/src/App.jsx`
- `frontend/src/components/Layout.jsx`
- `frontend/src/context/AuthContext.jsx`
- `frontend/src/context/LanguageContext.jsx`
- `frontend/src/pages/LoginPage.jsx`
- `frontend/src/pages/RegisterPage.jsx`
- `frontend/src/pages/ResidentDashboardPage.jsx`
- `frontend/src/pages/EmployeeDashboardPage.jsx`
- `frontend/src/pages/AdminDashboardPage.jsx`
- `frontend/src/pages/AdminUsersPage.jsx`
- `frontend/src/pages/AdminReadingsPage.jsx`
- `frontend/src/pages/PaymentsPage.jsx`
- `frontend/src/pages/ApartmentPage.jsx`
- `frontend/src/pages/RequestsPage.jsx`
- `frontend/src/pages/ContactsPage.jsx`
- `backend/app/Http/Controllers/Api/AuthController.php`
- `backend/app/Http/Controllers/Api/AdminUserController.php`
- `backend/app/Http/Controllers/Api/AdminReadingsController.php`
- `backend/app/Http/Controllers/Api/EmployeeDashboardController.php`
- `backend/database/migrations/2026_05_19_000900_add_my_resource_fields_to_users_table.php`

## Проверка

Frontend успешно собран командой:

```bash
cd frontend
npm run build
```

Backend проверен командами:

```bash
php -l backend/app/Http/Controllers/Api/AuthController.php
php -l backend/app/Http/Controllers/Api/AdminUserController.php
php -l backend/app/Http/Controllers/Api/AdminReadingsController.php
php -l backend/app/Http/Controllers/Api/EmployeeDashboardController.php
php artisan route:list --path=api
```
