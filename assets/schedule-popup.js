(function () {
  'use strict';

  const scheduleDialog = document.createElement('dialog');
  scheduleDialog.id = 'schedule-dialog';
  scheduleDialog.className = 'info-dialog';
  scheduleDialog.setAttribute('aria-labelledby', 'schedule-dialog-title');
  scheduleDialog.setAttribute('aria-describedby', 'schedule-dialog-description');
  scheduleDialog.innerHTML = `
    <div class="info-dialog-content text-center">
      <button
        id="btn-close-schedule"
        type="button"
        class="info-dialog-close"
        aria-label="Ablauf-Overlay schließen"
      >
        <span aria-hidden="true">&times;</span>
      </button>
      <h2 id="schedule-dialog-title" class="font-serif-title text-2xl sm:text-3xl text-[#222222]">
        Ablauf
      </h2>
      <div id="schedule-dialog-description" class="mt-5 space-y-5 text-sm sm:text-base text-[#222222]">
        <section>
          <h3 class="mb-2 font-serif-title text-xl font-semibold">Treffpunkt</h3>
          <p>ab 13:30Uhr</p>
          <p class="mt-1 text-sm">
            <a
              href="https://maps.app.goo.gl/JnJRckgkKEP93jSX7"
              class="underline decoration-[#C88D7F] underline-offset-4 hover:text-[#C91871] transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              Standesamt Mandlstraße 14, 80802 München
            </a>
          </p>
        </section>
        <section class="text-[#C91871]">
          <h3 class="mb-2 font-serif-title text-xl font-semibold">Trauung</h3>
          <p>um 13:45 Uhr</p>
          <p class="mt-1 text-sm">
          </p>
        </section>
        <section>
          <h3 class="mb-2 font-serif-title text-xl font-semibold">Pause</h3>
          <p>von 15:00 Uhr bis 17:45 Uhr</p>
        </section>
        <section>
          <h3 class="mb-2 font-serif-title text-xl font-semibold">Feier</h3>
          <p>um 17:45 Uhr</p>
          <p class="mt-1 text-sm">
            <a
              href="https://maps.app.goo.gl/NrCCnuXdTsLW4gbx9"
              class="underline decoration-[#C88D7F] underline-offset-4 hover:text-[#C91871] transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              Knödelalm, Friedenstr. 12, 81671 München
            </a>
          </p>
        </section>
      </div>
    </div>
  `;

  document.body.append(scheduleDialog);

  const scheduleButton = document.getElementById('btn-schedule');
  const closeScheduleButton = document.getElementById('btn-close-schedule');

  if (scheduleButton && closeScheduleButton) {
    scheduleButton.addEventListener('click', () => scheduleDialog.showModal());
    closeScheduleButton.addEventListener('click', () => scheduleDialog.close());
    scheduleDialog.addEventListener('click', (event) => {
      if (event.target === scheduleDialog) scheduleDialog.close();
    });
  }
})();
