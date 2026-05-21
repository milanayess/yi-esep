МОЙ РЕСУРС. ЗАПУСК ЧЕРЕЗ XAMPP

1. Распаковать архив проекта.

2. Открыть XAMPP и запустить:
   - Apache
   - MySQL

3. Открыть phpMyAdmin:
   http://localhost/phpmyadmin

4. Импортировать базу:
   database/myresource_xampp_fixed.sql

   База сама создаётся с названием myresource.
   Старые таблицы перед импортом удаляются.

5. Проверить файл backend/.env:

   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=myresource
   DB_USERNAME=root
   DB_PASSWORD=

6. Установить зависимости backend:

   cd backend
   composer install
   php artisan key:generate
   php artisan config:clear
   php artisan cache:clear
   php artisan serve

   Backend должен работать здесь:
   http://127.0.0.1:8000

7. Запустить frontend во втором терминале:

   cd frontend
   rm -rf node_modules package-lock.json
   npm install
   npm run dev

   Frontend должен работать здесь:
   http://localhost:5173

8. Входы:

   Администратор:
   http://localhost:5173/admin/login
   +996700000001
   Admin-2026

   Сотрудник 1:
   http://localhost:5173/employee/login
   +996700000101
   Employee-01

   Сотрудник 2:
   http://localhost:5173/employee/login
   +996700000102
   Employee-02

   Сотрудник 3:
   http://localhost:5173/employee/login
   +996700000103
   Employee-03

   Жилец:
   http://localhost:5173/login
   +996700000012
   Resident-12

   Жилец по лицевому счёту:
   MR-00012
   0012

9. Квитанции:

   У жильца открыть раздел «Платежи и квитанции».
   По умолчанию открывается квитанция за прошедший месяц.
   В квитанции показаны: ресурс, единица измерения, расход, тариф, начислено, перерасчёт, льгота, пени и итог к оплате в сомах.
   Кнопка «Скачать квитанцию» формирует PDF-файл.
   Кнопка «Оплатить» переводит квитанцию в статус «Оплачено» в демонстрационном режиме.

   У сотрудника открыть раздел «Расход по квартирам».
   По выбранной квартире отображается квитанция за прошедший месяц, без данных собственника.
   Сотрудник может скачать квитанцию, но не оплачивает её.

ВАЖНО
После импорта SQL не запускать php artisan migrate:fresh --seed.
Эта команда сотрёт импортированную базу.
