# Собирает немецкую версию de.html из index.html по словарю переводов.
# Запуск: python3 tools/make_de.py  (после любых правок русского текста)
import re,sys
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC=os.path.join(ROOT,'index.html'); DST=os.path.join(ROOT,'de.html')
s=open(SRC).read()
T={
'Clearline Studio — веб-студия':'Clearline Studio — Webdesign-Studio',
'К содержимому':'Zum Inhalt',
'Услуги':'Leistungen','Работы':'Arbeiten','Процесс':'Ablauf','Цены':'Preise','Студия':'Studio',
'Обсудить проект':'Projekt besprechen',
'Индивидуальный дизайн, ручной код и внимание к каждой детали. Без шаблонов, конструкторов и посредников.':'Individuelles Design, handgeschriebener Code und Liebe zum Detail. Ohne Templates, Baukästen und Vermittler.',
'01 — Услуги':'01 — Leistungen','Что мы делаем':'Was wir machen',
'Дизайн':'Design',
'Структура, прототип и макеты для всех экранов. С нуля, под ваш бизнес.':'Struktur, Prototyp und Layouts für alle Bildschirme. Von Grund auf, für Ihr Unternehmen.',
'Разработка':'Entwicklung',
'Быстрый чистый код, анимации, формы, интеграции с CRM и мессенджерами.':'Schneller, sauberer Code, Animationen, Formulare, Anbindung an CRM und Messenger.',
'Запуск':'Launch',
'Домен, хостинг, SEO, DSGVO и безопасность. Остаёмся на связи после запуска.':'Domain, Hosting, SEO, DSGVO und Sicherheit. Auch nach dem Launch sind wir für Sie da.',
'02 — Работы':'02 — Arbeiten','Скоро':'Bald',
'Открыть сайт ↗':'Website öffnen ↗','Открыть концепт: ':'Konzept öffnen: ','.html#ru"':'.html#de"',
'Пока — концепты.':'Vorerst Konzepte.','Дизайн без шаблонов':'Design ohne Templates',
'Студия только открылась, поэтому вместо портфолио показываем концепты: у каждого сайта свой характер, а не общий шаблон. Ваш проект может стать первым настоящим в этом списке.':'Das Studio ist gerade gestartet, deshalb zeigen wir statt eines Portfolios Konzepte: Jede Website hat ihren eigenen Charakter statt einer gemeinsamen Vorlage. Ihr Projekt kann das erste echte in dieser Liste sein.',
'Концепт · Кофейня':'Konzept · Café','Журнальная вёрстка':'Editoriales Layout',
'Крупный шрифт с засечками, асимметрия и меню как в журнале — вместо привычного «баннер и три карточки».':'Große Serifenschrift, Asymmetrie und eine Karte wie im Magazin — statt des üblichen „Banner und drei Kacheln“.',
'Концепт · Строительная фирма':'Konzept · Baufirma','Строгая сетка':'Strenges Raster',
'Чёрный, жёлтый и крупные цифры: сайт выглядит так же надёжно, как работа, которую он продаёт.':'Schwarz, Gelb und große Zahlen: Die Website wirkt so solide wie die Arbeit, die sie verkauft.',
'Концепт · Стоматология':'Konzept · Zahnarztpraxis','Воздух и мягкие формы':'Weißraum und weiche Formen',
'Спокойные цвета, много свободного места и никаких стоковых фото — врачу хочется доверять ещё до визита.':'Ruhige Farben, viel Weißraum und keine Stockfotos — man vertraut der Praxis schon vor dem ersten Besuch.',
'Концепт · Фотограф':'Konzept · Fotograf','Тёмная галерея':'Dunkle Galerie',
'Интерфейс отходит на второй план: снимки во весь экран, тонкий шрифт и ничего лишнего.':'Die Oberfläche tritt zurück: Bilder im Vollformat, feine Schrift und nichts Überflüssiges.',
'Стать первым проектом →':'Erstes Projekt werden →',
'03 — Процесс':'03 — Ablauf','Пять шагов':'Fünf Schritte','до запуска':'bis zum Launch',
'Прозрачно на каждом этапе: вы всегда знаете, что происходит и что будет дальше.':'Transparent in jeder Phase: Sie wissen immer, was gerade passiert und was als Nächstes kommt.',
'Разбор идеи':'Analyse Ihrer Idee','Знакомство':'Kennenlernen',
'Разбираем вашу идею: задачу, цели и аудиторию. Короткий бриф — и понятно, каким будет сайт.':'Wir analysieren Ihre Idee: Aufgabe, Ziele und Zielgruppe. Ein kurzes Briefing — und es ist klar, wie die Website wird.',
'Фиксированная цена':'Festpreis','Договор':'Vertrag',
'Цена по выбранному тарифу, сроки и план работ. Подписываем договор.':'Preis laut gewähltem Paket, Zeitplan und Ablauf. Wir unterschreiben den Vertrag.',
'Любые правки':'Alle Korrekturen',
'Прототип, затем макеты. Спокойно принимаем любые правки.':'Erst Prototyp, dann Layouts. Jede Korrektur nehmen wir gelassen an.',
'Тестовый адрес':'Testadresse',
'Код и интеграции. Прогресс виден на тестовом адресе в любой момент.':'Code und Integrationen. Den Fortschritt sehen Sie jederzeit unter einer Testadresse.',
'Ваш домен':'Ihre Domain',
'Проверка по чек-листу, переезд на ваш домен, передача доступов.':'Prüfung nach Checkliste, Umzug auf Ihre Domain, Übergabe aller Zugänge.',
'04 — Цены':'04 — Preise','Честные цены.':'Faire Preise.','Без сюрпризов.':'Ohne Überraschungen.',
'Цена фиксирована и зависит только от выбранного тарифа — в процессе она не растёт. Оплата частями: 50% на старте, 50% после сдачи. Цены окончательные: НДС не взимается (Kleinunternehmer, §&nbsp;19&nbsp;UStG).':'Der Preis ist fest und hängt nur vom gewählten Paket ab — er steigt während des Projekts nicht. Zahlung in zwei Raten: 50&nbsp;% zum Start, 50&nbsp;% nach der Abnahme. Alle Preise sind Endpreise: Gemäß §&nbsp;19&nbsp;UStG wird keine Umsatzsteuer berechnet (Kleinunternehmer).',
'Лендинг':'Landingpage','+ 29 € / мес':'+ 29 € / Monat','+ 39 € / мес':'+ 39 € / Monat',
'(хостинг, SSL, обновления, поддержка и мелкие правки)':'(Hosting, SSL, Updates, Support und kleine Änderungen)',
'7–14 дней':'7–14 Tage','3–5 недель':'3–5 Wochen',
'До 8 смысловых блоков':'Bis zu 8 Inhaltsblöcke','Индивидуальный дизайн':'Individuelles Design',
'Адаптив под все экраны':'Optimiert für alle Bildschirme','Форма заявки с отправкой на почту':'Anfrageformular mit Versand per E-Mail',
'Хостинг, обновления и поддержка':'Hosting, Updates und Support','Выбрать':'Auswählen','Хит':'Beliebt',
'Сайт компании':'Firmenwebsite','До 10 уникальных страниц':'Bis zu 10 individuelle Seiten',
'Дизайн-концепция и UI-kit':'Designkonzept und UI-Kit','Блог или новости':'Blog oder News',
'До 2 дополнительных языков':'Bis zu 2 zusätzliche Sprachen','SEO-основа и DSGVO':'SEO-Grundlagen und DSGVO',
'05 — Студия':'05 — Studio','Прямой контакт.':'Direkter Kontakt.','Без посредников.':'Ohne Vermittler.',
'контактное лицо от брифа до запуска':'Ansprechpartner vom Briefing bis zum Launch','шаблонов и конструкторов':'Templates und Baukästen',
'проект одновременно, не больше':'Projekt gleichzeitig, nicht mehr',
'07 — Вопросы':'07 — Fragen','Частые вопросы':'Häufige Fragen',
'Может ли цена вырасти в процессе?':'Kann der Preis während des Projekts steigen?',
'Нет. Итоговая стоимость фиксирована: она определяется выбранным тарифом и указывается в договоре. Никаких скрытых доплат и сюрпризов: если вы сами захотите добавить что-то сверх оговорённого, мы сначала назовём цену, и без вашего согласия она не изменится.':'Nein. Der Endpreis ist fest: Er ergibt sich aus dem gewählten Paket und steht im Vertrag. Keine versteckten Zusatzkosten, keine Überraschungen: Wenn Sie selbst etwas über den vereinbarten Umfang hinaus wünschen, nennen wir zuerst den Preis — ohne Ihre Zustimmung ändert sich nichts.',
'Как менять тексты и фото на сайте?':'Wie ändere ich Texte und Fotos auf der Website?',
'Просто напишите нам в WhatsApp или на почту. Небольшие правки текстов и фото входят в поддержку (29 € в месяц для лендинга, 39 € для сайта компании).':'Schreiben Sie uns einfach per WhatsApp oder E-Mail. Kleine Text- und Bildänderungen sind im Support enthalten (29 € pro Monat für die Landingpage, 39 € für die Firmenwebsite).',
'Работаете по договору?':'Arbeiten Sie mit Vertrag?',
'Да, официально: договор, счёт (Rechnung) и все документы.':'Ja, ganz offiziell: Vertrag, Rechnung und alle Unterlagen.',
'А если результат не понравится?':'Und wenn mir das Ergebnis nicht gefällt?',
'Каждый этап согласовывается с вами, поэтому сюрпризов в конце не бывает. Если дизайн не попал в ожидания, мы сделаем новую концепцию.':'Jede Phase wird mit Ihnen abgestimmt, deshalb gibt es am Ende keine Überraschungen. Trifft das Design nicht Ihre Erwartungen, erstellen wir ein neues Konzept.',
'Кому принадлежит сайт?':'Wem gehört die Website?',
'Вам. Домен, хостинг и исходный код оформляются на вас, все доступы передаём после запуска.':'Ihnen. Domain, Hosting und Quellcode laufen auf Ihren Namen, alle Zugänge übergeben wir nach dem Launch.',
'08 — Контакт':'08 — Kontakt','Давайте сделаем':'Lassen Sie uns','что-то красивое':'etwas Schönes bauen',
'Первый разбор идеи — бесплатно. Ответим в течение рабочего дня.':'Die erste Analyse Ihrer Idee ist kostenlos. Wir antworten innerhalb eines Werktags.',
'Имя':'Name','WhatsApp или e-mail':'WhatsApp oder E-Mail','Тариф':'Paket','Пока не знаю':'Noch unsicher','Другое':'Sonstiges',
'О проекте':'Über das Projekt',
'Я согласен(-на) на обработку моих данных для ответа на заявку согласно':'Ich willige in die Verarbeitung meiner Daten zur Beantwortung meiner Anfrage gemäß der',
'Отправить заявку':'Anfrage senden','Наверх ↑':'Nach oben ↑',
'Независимая веб-студия: сайты компаний и лендинги с индивидуальным дизайном, ручным кодом и соблюдением DSGVO.':'Unabhängiges Webdesign-Studio: Firmenwebsites und Landingpages mit individuellem Design, handgeschriebenem Code und DSGVO-konform.',
'Clearline Studio — на главную':'Clearline Studio — zur Startseite','Язык сайта':'Sprache der Website','Открыть меню':'Menü öffnen',
'В будущем':'Demnächst','+ 10 € / мес':'+ 10 € / Monat',
'(к подписке; подключается к лендингу или сайту компании)':'(zum Abo; für die Landingpage oder die Firmenwebsite)',
'+ 1–2 недели':'+ 1–2 Wochen',
'AI-ассистент на сайте, отвечает клиентам 24/7':'KI-Assistent auf der Website, beantwortet Kundenfragen rund um die Uhr',
'Знает ваши услуги, цены и частые вопросы':'Kennt Ihre Leistungen, Preise und häufigen Fragen',
'Принимает заявки и записи':'Nimmt Anfragen und Terminwünsche entgegen',
'Пересылает заявки в WhatsApp или на почту':'Leitet Anfragen per WhatsApp oder E-Mail weiter',
'Отвечает на языке клиента':'Antwortet in der Sprache des Kunden',
'Настройка под DSGVO':'DSGVO-konforme Einrichtung',
'Как проходит общение?':'Wie läuft die Kommunikation ab?',
'Письменно — в WhatsApp или по почте. Все договорённости остаются в переписке, ничего не теряется. Прогресс вы в любой момент видите на тестовом адресе.':'Schriftlich — per WhatsApp oder E-Mail. Alle Absprachen bleiben im Verlauf festgehalten, nichts geht verloren. Den Fortschritt sehen Sie jederzeit unter einer Testadresse.',
'Например: чем занимается ваш бизнес? Что должен делать сайт? Есть ли сайты, которые вам нравятся?':'Zum Beispiel: Was macht Ihr Unternehmen? Was soll die Website leisten? Gibt es Websites, die Ihnen gefallen?',
'06 — Отзывы':'06 — Kundenstimmen','Что говорят':'Was unsere','клиенты':'Kunden sagen',
'Студия только открылась, поэтому отзывов пока нет. Они появятся здесь после первых проектов — только настоящие и с согласия клиентов.':'Das Studio ist gerade gestartet, deshalb gibt es noch keine Bewertungen. Sie erscheinen hier nach den ersten Projekten — nur echte und mit Zustimmung der Kunden.',
}
# hero word
s,n=re.subn(r'<span class="hero__word" aria-label="Сайты">.*?<span class="hero__line"','<span class="hero__word" aria-label="Websites">'+''.join(f'<span class="ch" aria-hidden="true">{c}</span>' for c in 'Websites')+'<span class="hero__line"',s,flags=re.S); assert n==1
s,n=re.subn(r'Datenschutzerklärung</a>\.','Datenschutzerklärung</a> ein.',s); assert n==1
for k in sorted(T,key=len,reverse=True):
    if k not in s: print('MISSING',repr(k[:50])); continue
    s=s.replace(k,T[k])
s=s.replace('<html lang="ru">','<html lang="de">')
s=s.replace('<a href="index.html" lang="ru" hreflang="ru" aria-current="page">RU</a><a href="de.html" lang="de" hreflang="de">DE</a>','<a href="index.html" lang="ru" hreflang="ru">RU</a><a href="de.html" lang="de" hreflang="de" aria-current="page">DE</a>')
left=[m for m in re.findall(r'>([^<>]*[А-Яа-яЁё][^<>]*)<',s)]
left+= re.findall(r'="([^"]*[А-Яа-яЁё][^"]*)"',s)
print('left:',left)
open(DST,'w').write(s)
