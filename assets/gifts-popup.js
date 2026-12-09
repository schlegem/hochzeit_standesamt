(function () {
  'use strict';

  const giftsDialog = document.createElement('dialog');
  giftsDialog.id = 'gifts-dialog';
  giftsDialog.className = 'info-dialog';
  giftsDialog.setAttribute('aria-labelledby', 'gifts-dialog-title');
  giftsDialog.setAttribute('aria-describedby', 'gifts-dialog-description');
  giftsDialog.innerHTML = `
    <div class="info-dialog-content">
      <button
        id="btn-close-gifts"
        type="button"
        class="info-dialog-close"
        aria-label="Geschenke-Overlay schließen"
      >
        <span aria-hidden="true">&times;</span>
      </button>
      <h2 id="gifts-dialog-title" class="font-serif-title text-2xl sm:text-3xl text-[#222222]">
        Geschenke
      </h2>
      <p id="gifts-dialog-description" class="mt-4 text-sm sm:text-base leading-relaxed text-[#3D3937]">
        PlayStation 5
      </p>
      <p id="gifts-dialog-description" class="mt-4 text-sm sm:text-base leading-relaxed text-[#3D3937]">
        GTA 5
      </p>
      <p id="gifts-dialog-description" class="mt-4 text-sm sm:text-base leading-relaxed text-[#3D3937]">
        Ein Cockpit für einen Flugsimulator
      </p>
      <p id="gifts-dialog-description" class="mt-4 text-sm sm:text-base leading-relaxed text-[#3D3937]">
        Wollt ihr uns eine Freude machen, dann lasst doch unser Sparschwein lachen.
      </p>
    </div>
  `;

  document.body.append(giftsDialog);

  const btnGifts = document.getElementById('btn-gifts');
  const btnCloseGifts = document.getElementById('btn-close-gifts');

  if (btnGifts && btnCloseGifts) {
    btnGifts.addEventListener('click', () => giftsDialog.showModal());
    btnCloseGifts.addEventListener('click', () => giftsDialog.close());
    giftsDialog.addEventListener('click', (event) => {
      if (event.target === giftsDialog) giftsDialog.close();
    });
  }
})();
