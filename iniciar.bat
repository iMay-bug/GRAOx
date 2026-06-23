@echo off
rem Iniciar site GRAOx

cd /d "%~dp0"

:menu
cls
echo ===================================================
echo               INICIAR SITE - GRAOx
echo ===================================================
echo.
echo 1. Abrir Para mim (npm run dev)
echo 2. ABRIR PARA TODOS (npm run dev -- --host)
echo 3. Sair
echo.
echo ===================================================
set /p opcao="Escolha uma opcao (1-3): "

if "%opcao%"=="1" goto local
if "%opcao%"=="2" goto rede
if "%opcao%"=="3" goto sair
goto menu

:local
echo.
echo Iniciando o site localmente...
echo O navegador abrira automaticamente em http://localhost:3000
echo.
npm run dev
goto fim

:rede
echo.
echo Iniciando o site para todos na rede local...
echo O navegador abrira automaticamente em http://localhost:3000
echo.
npm run dev -- --host
goto fim

:sair
exit

:fim
pause
