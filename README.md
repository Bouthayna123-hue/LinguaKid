# KidsGames

KidsGames is a French and English learning game for children. Angular owns the screens and navigation, ASP.NET Core owns account data, path order, questions, validation and progress, and Phaser draws the child adventure map.

## Project layout

- `Frontend/src/app/core/models` contains API and UI types.
- `Frontend/src/app/core/services` contains the Angular HTTP clients.
- `Frontend/src/app/features/auth`, `parent`, `child` and `admin` contain role specific screens.
- `KidsGames.Api/Controllers` exposes the API; `Data` contains EF Core configuration and optional demo SQL; `Models` and `DTOs` describe persisted data and API payloads; `Migrations` preserves schema history.

## Run locally

1. Start MySQL and create the configured database if needed:

   ```sql
   CREATE DATABASE kidsgames CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. Install or update the EF CLI to match EF Core 10 (`dotnet tool install --global dotnet-ef --version 10.0.13` if it is not installed; otherwise run the update command below). From `KidsGames.Api`, restore/build and apply migrations, then start the API:

   ```powershell
   dotnet tool update --global dotnet-ef --version 10.0.13
   dotnet restore
   dotnet ef database update
   dotnet run --launch-profile http
   ```

   The API listens at `http://localhost:5108`. Set your MySQL credentials in `KidsGames.Api/appsettings.json` or a local override.

3. Optional: load the sample categories, vocabulary and eight ordered levels:

   ```powershell
   cmd /c "mysql -u root -p kidsgames < KidsGames.Api\Data\seed-demo.sql"
   ```

   This script creates no parent or child accounts. It loads sample paths for Grades 1, 2 and 3. Questions are linked to levels through `LevelWords`; level rows do not require a category. Existing reserved demo level IDs are refreshed if you rerun the script.

4. In another terminal, start Angular:

   ```powershell
   cd Frontend
   npm ci
   npm start
   ```

   Open `http://localhost:4200`. `Frontend/src/environments/environment.ts` points to the local API URL. If you change the API port, update it there.

## Accounts and flow

- Parents create an account in the login screen, then add child profiles in Parent Space. The backend scopes child, path and statistics requests to the signed in parent.
- Parents can review each child's actual stars, sessions, success rate, words learned and grade path progress, or open the child map from the child card.
- The administrator signs in with the development credentials in `KidsGames.Api/appsettings.Development.json` (`admin@kidsgames.local` / `ChangeThisAdminPassword1!`). Change these local credentials before sharing or deploying the project.
- The admin dashboard reports child and answer totals, the most populated grade, and questions with the highest correct-answer rate. It also lists parent accounts with their linked children, grades and stars. Vocabulary is grouped into category cards.
- In Admin → Learning Path, choose Grade 1, 2, or 3, then add levels, set game type and pass score, enter questions for each level, and arrange that grade's path. Category does not determine a level's questions.
- Angular services call the API with the HttpOnly session cookie. The API validates the role, parent-child ownership, level and session operations. Phaser receives level data from Angular and reports a selected level back to Angular; it does not call the API.

## Sample data and migrations

Keep EF migrations in source control. After pulling schema changes, apply them with `dotnet ef database update`. `KidsGames.Api/Data/seed-demo.sql` is optional sample learning content, not application mock data. A parent must register and create their own children before opening the child experience.
