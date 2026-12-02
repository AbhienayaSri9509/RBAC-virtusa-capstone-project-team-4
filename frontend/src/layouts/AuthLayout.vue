<template>
  <div class="auth">
    <section class="auth__panel">
      <div class="auth__brand">
        <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true">
          <rect width="32" height="32" rx="8" fill="#f2b64a" />
          <path d="M9 25V13a7 7 0 0 1 14 0v12" fill="none" stroke="#15181d" stroke-width="2.6" />
          <path d="M13 25v-7h6v7" fill="none" stroke="#15181d" stroke-width="2.2" />
        </svg>
        <strong>Gatehouse</strong>
      </div>

      <div class="auth__pitch">
        <h2>One portal.<br />Two doors.</h2>
        <p>
          Administrators and regular users sign in at the same place, but each role only sees
          — and can only reach — the pages it is allowed to.
        </p>

        <ol class="auth__flow">
          <li><span>01</span> Sign in → server issues a JWT with your role</li>
          <li><span>02</span> Vue router guard checks role &amp; permission on every page</li>
          <li><span>03</span> Express middleware checks again on every API call</li>
        </ol>
      </div>

     
    </section>

    <section class="auth__form">
      <RouterView />
    </section>
  </div>
</template>
