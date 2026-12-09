import React from 'react'
import { Heading, Rule } from '../components/Ornaments.jsx'
import { CONTACT_EMAIL } from '../lib/constants.js'

const S = ({ t, children }) => (
  <section className="mt-7">
    <h2 className="font-script text-terra text-[34px] leading-none">{t}</h2>
    <div className="mt-2 space-y-2 text-[18px] just">{children}</div>
  </section>
)

/* Політика конфіденційності: #privacy (доступна й без входу) */
export default function Privacy({ back = '#home' }) {
  return (
    <article className="max-w-2xl mx-auto px-5 pt-8 pb-12">
      <a href={back} className="smallcaps text-[16px] text-sage-deep">← назад</a>
      <Heading script="Про ваші" title="Дані" className="mt-4" />
      <p className="text-center italic text-ink/70 mt-2">Коротко й чесно: що зберігає «Театральний щоденник» і хто це бачить.</p>
      <Rule className="my-6" />

      <S t="Що ми зберігаємо">
        <p><b className="font-semibold">Для входу:</b> вашу електронну пошту (і, якщо ви входите через Google, імʼя з Google-акаунта). Паролів немає: вхід відбувається через одноразове посилання або Google.</p>
        <p><b className="font-semibold">Профіль:</b> імʼя, нік, місто, кілька слів про себе й портрет — тільки те, що ви заповнили самі.</p>
        <p><b className="font-semibold">Щоденник:</b> вистави, дати, театри, оцінки, рецензії, цитати, місця в залі, ціни квитків, фото, компаньйони й друзі.</p>
      </S>

      <S t="Хто це бачить">
        <p><b className="font-semibold">Вашу пошту не бачить ніхто</b> з користувачів: вона зберігається окремо від профілю й недоступна через сайт.</p>
        <p>Імʼя, нік, місто, «про себе» й портрет бачать усі, хто увійшов, — щоб вас можна було знайти й позначити компаньйоном.</p>
        <p>Вистави й оцінки бачать ті, кому ви відкрили щоденник у кабінеті: усі, лише друзі або тільки ви. Компаньйони бачать спільну виставу і ваші враження про неї. Ціни квитків і місця в залі іншим не показуються.</p>
      </S>

      <S t="Де зберігається">
        <p>Дані зберігаються в базі Supabase. Доступ до кожного запису перевіряє сама база, а не лише сайт. Фото лежать у приватному сховищі й відкриваються за тимчасовими посиланнями.</p>
        <p>У браузері зберігається лише токен входу та ваші налаштування фільтрів. Рекламних трекерів і сторонньої аналітики немає.</p>
      </S>

      <S t="Ваші права">
        <p>У кабінеті можна будь-коли змінити профіль і приватність, <b className="font-semibold">завантажити всі свої дані</b> одним файлом або <b className="font-semibold">видалити акаунт</b>. Під час видалення зникають профіль, записи, оцінки, рецензії, фото й дружні звʼязки. Спільна вистава лишається в щоденниках компаньйонів, але вже без вас.</p>
        {CONTACT_EMAIL && <p>Питання про дані: <a className="underline text-velvet" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> ({CONTACT_EMAIL}).</p>}
      </S>
    </article>
  )
}
