@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ====================================================
echo  hue 3D Album Player 本機預覽伺服器
echo  網址：http://127.0.0.1:8080/
echo  關閉此視窗或按 Ctrl+C 即可停止伺服器
echo ====================================================
start "" /b cmd /c "timeout /t 1 /nobreak >nul & start http://127.0.0.1:8080/"
where python >nul 2>nul
if %errorlevel%==0 (
  python -m http.server 8080 --bind 127.0.0.1
) else (
  py -m http.server 8080 --bind 127.0.0.1
)
