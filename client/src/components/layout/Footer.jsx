export default function Footer() {
return (
<footer
className="
bg-gradient-to-r
from-blue-950
via-blue-800
to-blue-600
    border-t
    border-blue-800/50

    text-white
  "
>
  <div
    className="
      max-w-screen-2xl
      mx-auto
      px-4
      sm:px-6
      lg:px-8
      py-4
    "
  >
    <div
      className="
        flex
        flex-col
        sm:flex-row
        items-center
        justify-between
        gap-2
        sm:gap-4
        text-center
        sm:text-left
      "
    >
      {/* =========================================
          COPYRIGHT
      ========================================== */}
      <div className="text-xs sm:text-sm text-blue-100">
        © {new Date().getFullYear()} Addis Mesob Center

        <span className="hidden sm:inline mx-2 text-blue-300">
          •
        </span>

        <span className="block sm:inline mt-1 sm:mt-0">
          All rights reserved.
        </span>
      </div>

      {/* =========================================
          DEVELOPER
      ========================================== */}
      <div
        className="
          flex
          items-center
          gap-2
          text-xs
          sm:text-sm
        "
      >
        <span className="text-blue-100">
          Developed by
        </span>

        <span
          className="
            font-bold
            tracking-widest
            text-white
          "
        >
          KM-TECK
        </span>
      </div>
    </div>
  </div>
</footer>

);
}
