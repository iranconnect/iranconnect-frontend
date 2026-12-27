// frontend/components/BusinessClaim.jsx
import { usePageCopy } from "../../locales/pageCopy";
import ClaimBusinessWidget from "../ClaimBusinessWidget";

export default function BusinessClaim({
  biz,
  isLoggedIn,
  isAdminView,
}) {
  const { ui } = usePageCopy();
  if (!biz) {
    return null;
  }

  if (isAdminView) {
    return null;
  }

  if (biz.owner_verified) {
    return (
      <section className="card mt-10 p-6 text-center space-y-3">
        <div
          className="text-3xl"
          role="img"
          aria-label={ui("Verified business owner")}
        >
          🎖️
        </div>

        <h2 className="text-lg font-semibold text-turquoise">
          {ui("Verified Business")}
        </h2>

        <p className="mx-auto max-w-xl text-sm text-[var(--text)]">
          {ui("This business has been verified by its owner. If you are the rightful owner and believe this verification is incorrect, please contact IranConnect support.")}
        </p>

        <a
          href="/contact"
          className="mt-2 inline-block text-sm text-turquoise hover:underline"
        >
          {ui("Contact Support")}
        </a>
      </section>
    );
  }

  if (!isLoggedIn) {
    return (
      <section className="mt-10 border-[var(--border)] pt-0 text-center">
        <button
          type="button"
          onClick={() => {
            window.location.href =
              `/auth/login?redirect=/business/${biz.slug}`;
          }}
          className="btn-primary inline-block px-6 py-3"
        >
          {ui("Claim this business")}
        </button>

        <p className="mt-2 text-sm opacity-70">
          {ui("Sign in to start a business claim.")}
        </p>
      </section>
    );
  }

  return (
    <section className="mt-10 border-[var(--border)] pt-0 text-center">
      <ClaimBusinessWidget businessId={biz.id} />
    </section>
  );
}
