@echo off
cd /d "%~dp0"
echo Installing dependencies...
call npm install
if errorlevel 1 exit /b 1
echo Generating Prisma client...
call npx prisma generate
echo Done.
exit /b 0
