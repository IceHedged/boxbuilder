@echo off
chcp 65001 >nul
rem Sleep een of meer garenscans (1200 dpi, zwarte achtergrond) op dit bestand.
cd /d "%~dp0"
python -c "import cv2, numpy, PIL" 2>nul || python -m pip install --upgrade opencv-python numpy pillow
python garen_scan.py %* --uit garen
pause
