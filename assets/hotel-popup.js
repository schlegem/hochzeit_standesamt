(function () {
  'use strict';

  const hotelDialog = document.createElement('dialog');
  hotelDialog.id = 'hotel-dialog';
  hotelDialog.className = 'info-dialog';
  hotelDialog.setAttribute('aria-labelledby', 'hotel-dialog-title');
  hotelDialog.setAttribute('aria-describedby', 'hotel-dialog-description');
  hotelDialog.innerHTML = `
    <div class="info-dialog-content">
      <button
        id="btn-close-hotels"
        type="button"
        class="info-dialog-close"
        aria-label="Hotels-Overlay schließen"
      >
        <span aria-hidden="true">&times;</span>
      </button>
      <h2 id="hotel-dialog-title" class="font-serif-title text-2xl sm:text-3xl text-[#222222]">
        Hotels
      </h2>
      <p id="hotel-dialog-description" class="mt-4 text-sm sm:text-base leading-relaxed text-[#3D3937]">
        Für die folgenden Hotels ist für euch ein Zimmerkontingent reserviert. Bitte bucht euer Zimmer bis spätestens zum 1. März 2027.
      </p>
      <section class="mt-5">
        <h3 class="font-serif-title text-lg font-semibold text-[#222222]">In der Nähe von uns</h3>
        <ul class="hotel-list mt-2 space-y-3 text-sm sm:text-base text-[#222222]">
          <li><a href="https://www.motel-one.com/de/hotels/muenchen/hotel-muenchen-parkstadt-schwabing/?utm_source=google&amp;utm_medium=cpc&amp;utm_campaign=de_perf_brand_mo_muenchen&amp;gad_source=1&amp;gad_campaignid=1481914238&amp;gbraid=0AAAAAD8xkgpSMZ3QFqL5Sscyjmg2d6--Z&amp;gclid=CjwKCAiAleTYBhA6EiwA9YSDKRdLFmGD8nf68LjQ71b3QCNTDu20mCwXEEDAR2zwpCtNic8PvUWsXxoC224QAvD_BwE" target="_blank" rel="noopener noreferrer">Hotel Motel One Parkstadt Schwabing</a></li>
          <li><a href="https://www.hotel-bb.com/de/hotel/muenchen-schwabing" target="_blank" rel="noopener noreferrer">B&amp;B HOTEL München-Schwabing</a></li>
          <li><a href="https://www.wyndhamhotels.com/de-de/trademark/munchen-deutschland/the-rilano-hotel-munich-trademark-collection" target="_blank" rel="noopener noreferrer">The Rilano Hotel München</a></li>
          <li><a href="https://www.hotel-bb.com/de/hotel/muenchen-city-nord" target="_blank" rel="noopener noreferrer">B&B HOTEL München City-Nord</a></li>
        </ul>
      </section>
      <section class="mt-5">
        <h3 class="font-serif-title text-lg font-semibold text-[#222222]">In der Nähe der Feier</h3>
        <ul class="hotel-list mt-2 space-y-3 text-sm sm:text-base text-[#222222]">
          <li><a href="https://www.motel-one.com/de/hotels/muenchen/hotel-muenchen-haidhausen/?utm_source=google&amp;utm_medium=cpc&amp;utm_campaign=de_perf_brand_mo_muenchen&amp;gad_source=1&amp;gad_campaignid=1481914238&amp;gbraid=0AAAAAD8xkgpSMZ3QFqL5Sscyjmg2d6--Z&amp;gclid=CjwKCAiAleTYBhA6EiwA9YSDKRdLFmGD8nf68LjQ71b3QCNTDu20mCwXEEDAR2zwpCtNic8PvUWsXxoC224QAvD_BwE" target="_blank" rel="noopener noreferrer">Hotel Motel One Haidhausen</a></li>
        </ul>
      </section>
    </div>
  `;

  document.body.append(hotelDialog);

  const btnHotels = document.getElementById('btn-hotels');
  const btnCloseHotels = document.getElementById('btn-close-hotels');

  if (btnHotels && btnCloseHotels) {
    btnHotels.addEventListener('click', () => hotelDialog.showModal());
    btnCloseHotels.addEventListener('click', () => hotelDialog.close());
    hotelDialog.addEventListener('click', (event) => {
      if (event.target === hotelDialog) hotelDialog.close();
    });
  }
})();
