# Папка ассетов

Сюда кладёшь свои PNG (с прозрачностью). Файлы подхватываются автоматически.

## Персонажи
```
characters/korzhik/idle.png      (обязательно)
characters/korzhik/happy.png     (для похвалы)
characters/korzhik/point.png     (для подсказки)
characters/korzhik/celebrate.png (для награды)
characters/kompot/idle.png
characters/karamelka/idle.png
characters/mama/idle.png
characters/papa/idle.png
characters/friend-1/idle.png ...
```
Если есть только одна поза — клади `idle.png`, остального не требуется.

## Предметы (имя файла = ключ в JSON уровня)
```
items/apple.png   fruits/banana.png   animals/cat.png
shapes/circle.png toys/teddy.png
```

## Фоны локаций
```
backgrounds/home.png  backgrounds/nursery.png  backgrounds/garden.png
backgrounds/playground.png backgrounds/school.png backgrounds/park.png
backgrounds/beach.png backgrounds/forest.png
```

## Озвучка / звуки (позже, mp3)
```
audio/<id>.mp3        — реплики (предпочтительнее синтеза)
audio/sfx/pop.mp3     — звуки (если нет — синтезируются через WebAudio)
audio/sfx/success.mp3
```

Пока файла нет — показывается эмодзи-плейсхолдер, игра работает.
