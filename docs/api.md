# API проекта «Мой Ресурс»

## Аутентификация

- `POST /api/auth/register` — регистрация жильца и создание заявки на привязку квартиры.
- `POST /api/auth/login` — вход администратора, сотрудника или жильца.
- `GET /api/auth/me` — получение текущего пользователя.
- `POST /api/auth/logout` — выход из системы.
- `GET /api/auth/residents` — список активных жильцов для справочников.
- `POST /api/auth/resident-login` — резервный вход жильца через отдельный endpoint.

`POST /api/auth/login` поддерживает три типа входа:

```json
{
  "login_type": "phone",
  "role": "resident",
  "identifier": "+996700000012",
  "password": "Resident-12"
}
```

```json
{
  "login_type": "account_code",
  "role": "resident",
  "identifier": "MR-00012",
  "password": "0012"
}
```

```json
{
  "login_type": "email",
  "role": "employee",
  "identifier": "employee1@myresource.local",
  "password": "Employee-01"
}
```

Если регистрация жильца имеет статус `pending` или кабинет отключён, вход блокируется до подтверждения администратором.

## Регистрация жильца

`POST /api/auth/register` принимает обязательные поля:

```json
{
  "name": "Мээрим Асанова",
  "phone": "+996700000012",
  "email": "resident12@myresource.local",
  "password": "Resident-12",
  "address": "г. Бишкек, ул. Токтогула, дом 15, кв. 12",
  "apartment_number": "12",
  "account_number": "MR-00012",
  "floor": 4,
  "area_m2": 54.3,
  "residents_count": 3
}
```

После регистрации система создаёт жильца со статусом `pending`, `is_active=false` и кодом из квитанции. Код формируется из последних четырёх цифр лицевого счёта. Для `MR-00012` код равен `0012`.

## Общие справочники и страницы

Доступны авторизованным пользователям всех ролей:

- `GET /api/resources` — справочник ресурсов.
- `GET /api/news` — опубликованные новости.
- `GET /api/tariffs` — тарифы за выбранный месяц.
- `GET /api/dashboard` — личный кабинет жильца.
- `GET /api/readings` — журнал показаний жильца.
- `POST /api/readings/manual` — ручной ввод показания жильцом.
- `POST /api/readings/upload` — загрузка файла с показаниями.
- `POST /api/simulator/generate` — генерация демонстрационных показаний для текущего пользователя.

## Сотрудник УК/РСО

Доступно только пользователям с ролью `employee`:

- `GET /api/employee/apartments` — список активных квартир без персональных данных собственников.
- `GET /api/employee/dashboard` — расход, начисления, графики и последние показания выбранной квартиры.
- `GET /api/employee/readings` — журнал показаний с фильтрами по месяцу, квартире и ресурсу.

Основные query-параметры:

- `month=YYYY-MM` — месяц расчёта;
- `apartment=12` — номер квартиры;
- `resource_code=cold_water` — код ресурса.

В ответах сотрудника не передаются ФИО, email и телефон жильца. Сотрудник получает номер квартиры, лицевой счёт, адрес, этаж, площадь, количество проживающих, показания и начисления.

## Администратор

Доступно только пользователям с ролью `admin`:

- `GET /api/admin/dashboard` — агрегированная статистика по дому без графиков потребления.
- `GET /api/admin/users` — список жильцов и сотрудников.
- `POST /api/admin/users` — создание жильца или сотрудника.
- `PATCH /api/admin/users/{user}/status` — подтверждение, блокировка или активация кабинета.
- `GET /api/admin/readings` — общий журнал показаний с фильтрами.
- `GET /api/admin/tariffs` — список тарифов для редактирования.
- `POST /api/admin/tariffs` — создание тарифа.
- `GET /api/admin/news` — новости для администрирования.
- `POST /api/admin/news` — создание новости.
- `POST /api/admin/simulator/generate` — генерация демонстрационных показаний по активным жильцам.

## Создание пользователя администратором

`POST /api/admin/users` принимает поле `role`.

Для жильца используются `name`, `email`, `password`, `phone`, `apartment_number`, `account_number`, `address`, `floor`, `area_m2`, `residents_count`.

Для сотрудника используются `name`, `email`, `password`, `phone`. Квартира, адрес и лицевой счёт сотруднику не требуются.

Пример жильца:

```json
{
  "role": "resident",
  "name": "Мээрим Асанова",
  "email": "resident12@myresource.local",
  "password": "Resident-12",
  "apartment_number": "12",
  "account_number": "MR-00012",
  "address": "г. Бишкек, ул. Токтогула, дом 15, кв. 12",
  "floor": 4,
  "area_m2": 54.3,
  "residents_count": 3,
  "phone": "+996700000012"
}
```

Пример сотрудника:

```json
{
  "role": "employee",
  "name": "Айдана Бекбаева",
  "email": "employee1@myresource.local",
  "password": "Employee-01",
  "phone": "+996700000101"
}
```

## Сезонность отопления

В ответах по ресурсам поле `is_billable` показывает, начисляется ли ресурс в выбранном месяце. Для отопления в апреле–сентябре `is_billable=false`, а начисление возвращается как `0`. Поля `billing_basis` и `calculation_note` объясняют основание расчёта по каждому ресурсу.

## Ежедневный автоэмулятор

В ответах дашбордов и журналов показаний возвращается объект `simulation`. Он показывает дату проверки, количество активных квартир, количество записей за текущую дату и число новых записей, созданных при последней проверке.

Команды:

```bash
php artisan simulator:daily --force
php artisan simulator:daily --date=2026-05-12 --force
php artisan schedule:work
```

Планировщик Laravel запускает `simulator:daily --force` каждый день в 00:05 по часовому поясу `Asia/Bishkek`.
