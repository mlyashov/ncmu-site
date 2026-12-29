---
title: Светильники
order: 1
code: НЦМУ
draft: false
categories: [Фитоосвещение]
summary: Система ДГТУ позволяет настроить спектр и яркость света в теплице со смартфона. Светильники работают по расписанию даже без интернета.
image:
  src: /images/news-wireless-lighting-4.jpg
  alt: Две светодиодные панели с включёнными каналами разного цвета
zoomPhotos: true
videos:
  - title: Управление светильниками со смартфона через mesh-сеть
    driveId: 1iEBLX7Cks8rQ6s6CBz91VSeXyjFpy-30
  - title: Смена режима освещения с помощью ИИ-ассистента
    driveId: 1XgYj993pVjPXCCzPElsQJwlawjWTHCba
---

## Как устроен световой день в теплице

Утром светильники постепенно набирают яркость, к вечеру свет становится слабее. Чтобы воспроизвести такой цикл в теплице, нужно задать, как в течение суток меняется интенсивность света. При этом для разных культур и стадий роста исследователи подбирают ещё и состав спектра.

В беспроводной системе ДГТУ у каждого светильника четыре канала — белый, синий, красный и дальний красный. Яркость каждого канала регулируется отдельно. Так можно менять соотношение цветов в течение дня и сохранять настройки в виде сценария.

<figure class="mt-6">
<div class="grid grid-cols-2 gap-3">
<a class="news-cover" href="/images/news-lighting-software.jpg"><img class="w-full h-full object-cover" loading="lazy" decoding="async" src="/images/news-lighting-software.jpg" width="1320" height="994" alt="Исследователь настраивает светильник с ноутбука"></a>
<a class="news-cover" href="/images/news-lighting-software-2.jpg"><img class="w-full h-full object-cover" loading="lazy" decoding="async" src="/images/news-lighting-software-2.jpg" width="1110" height="835" alt="Разработчики обсуждают программу управления светом"></a>
</div>
<figcaption>Настройка сценария освещения в лаборатории ДГТУ. Один сценарий можно применить сразу к группе светильников.</figcaption>
</figure>

В НЦМУ «Агроинженерия будущего» получили свидетельство о регистрации программы для управления спектром фитоосвещения. Она позволяет создавать сценарии и переключать режимы без замены оборудования.

## Управление со смартфона через mesh-сеть

В действующей теплице прокладывать отдельную линию управления к каждому светильнику неудобно. Поэтому в беспроводной системе команды передают сами светильники. При включении их контроллеры находят соседние устройства и образуют mesh-сеть. Если связь с одним из них прерывается, команда может дойти до адресата по другому пути.

<figure class="mt-6">
<div class="grid grid-cols-2 gap-3">
<a class="news-cover" href="/images/news-wireless-lighting-2.jpg"><img class="w-full h-full object-cover" loading="lazy" decoding="async" src="/images/news-wireless-lighting-2.jpg" width="1110" height="739" alt="Демонстрация управления светильником со смартфона"></a>
<a class="news-cover" href="/images/news-wireless-lighting-3.jpg"><img class="w-full h-full object-cover" loading="lazy" decoding="async" src="/images/news-wireless-lighting-3.jpg" width="1110" height="739" alt="Настройки каналов освещения на экране смартфона"></a>
</div>
<figcaption>Управление со смартфона. В браузере можно менять интенсивность каждого канала без установки приложения.</figcaption>
</figure>

Когда расписание задано, светильники выполняют его автономно. Как меняется свет на стенде при настройке с телефона, можно увидеть в [видеодемонстрации](#videos).

## Как проверяют спектр на стенде

В лаборатории АПК ДГТУ исследователи также настроили проводное управление. Компьютер Raspberry Pi 5 передаёт команды по интерфейсу RS-485 с помощью протокола Modbus RTU. Микроконтроллер принимает их и регулирует яркость каналов.

<figure class="mt-6">
<div class="grid grid-cols-2 gap-3">
<a class="news-cover" href="/images/news-plant-lighting-1.jpg"><img class="w-full h-full object-cover" loading="lazy" decoding="async" src="/images/news-plant-lighting-1.jpg" width="1110" height="832" alt="Инженер настраивает оборудование в шкафу управления"></a>
<a class="news-cover" href="/images/news-plant-lighting-2.jpg"><img class="w-full h-full object-cover" loading="lazy" decoding="async" src="/images/news-plant-lighting-2.jpg" width="1110" height="832" alt="Измерение спектра под фитосветильником"></a>
</div>
<figcaption>Слева — настройка оборудования в шкафу управления. Справа — измерение спектра под светильником.</figcaption>
</figure>

Значения на регуляторах показывают, какой режим задан светильнику. Чтобы выяснить, сколько света доходит до растений, исследователи [измеряют спектр и плотность потока фотонов](/infrastructure/light/) при разных настройках.

## Настройка света в PLC Nova Console

В настольной программе PLC Nova Console можно выбрать один светильник по номеру или обратиться ко всей группе. На главной вкладке оператор регулирует каналы по отдельности. Если нужное сочетание уже сохранено, достаточно выбрать номер сцены.

<figure class="mt-6">
<a class="news-cover" href="/images/plc-nova-light.png"><img class="w-full" loading="lazy" decoding="async" src="/images/plc-nova-light.png" width="2400" height="1140" alt="Главная вкладка PLC Nova Console с регулировкой четырёх каналов света и выбором сцены"></a>
<figcaption>Главная вкладка PLC Nova Console. Под регуляторами синего, красного, дальнего красного и белого каналов расположены кнопки выбора сцены.</figcaption>
</figure>

Для повторяющихся действий предусмотрено расписание. Например, можно включать заданную яркость каждый день в 7:30 или привязать смену режима к восходу солнца. В расписании помещается до 20 записей.

<figure class="mt-6">
<a class="news-cover" href="/images/plc-nova-schedule.png"><img class="w-full" loading="lazy" decoding="async" src="/images/plc-nova-schedule.png" width="2400" height="1666" alt="Вкладка «Расписание» в PLC Nova Console с выбором времени, яркости и дней недели"></a>
<figcaption>Пример записи во вкладке «Расписание». Выбрано фиксированное время 07:30, яркость 5 и все дни недели.</figcaption>
</figure>

Другой способ изменить освещение — отправить текстовый или голосовой запрос ИИ-ассистенту. В [демонстрации работы с ассистентом](#video-2) исследователь вводит запрос на ноутбуке, и белый свет на стенде сменяется розовым.

В [инструкции по PLC Nova Console](https://drive.google.com/file/d/1sHvtr8Mm7FghvuVZH81WQbgeoeSrYnzy/view?usp=drive_link) показано, как подключить контроллер, настроить каналы, составить расписание и работать с ИИ-ассистентом. Для просмотра может потребоваться вход в аккаунт Google.

## Как оценить реакцию растений на свет

Система умеет фотографировать растения. Чтобы сопоставить снимки с условиями выращивания, исследователи разрабатывают модуль, который будет фиксировать влажность воздуха, состояние почвы и расход воды при поливе.

<figure class="mt-6">
<div class="grid grid-cols-2 gap-3">
<a class="news-cover" href="/images/news-wireless-lighting-5.jpg"><img class="w-full h-full object-cover" loading="lazy" decoding="async" src="/images/news-wireless-lighting-5.jpg" width="1110" height="739" alt="Светодиодные панели над лабораторными образцами"></a>
<a class="news-cover" href="/images/news-wireless-lighting-6.jpg"><img class="w-full h-full object-cover" loading="lazy" decoding="async" src="/images/news-wireless-lighting-6.jpg" width="1110" height="739" alt="Прозрачные ёмкости с образцами на стенде"></a>
</div>
<figcaption>Светодиодные панели над лабораторными образцами и образцы под досветкой крупным планом.</figcaption>
</figure>

Как разные сценарии досветки влияют на урожайность, предстоит проверить в теплице. На встрече с «Чегем Агро» специалисты центра обсудили, как адаптировать управление светильниками под задачи хозяйства.

О том, как связаны режим освещения и состав питательного раствора на разных стадиях роста, читайте в описании проекта [«Свет и питание растений в теплицах»](/projects/greenhouse/).
