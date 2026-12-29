import { useId } from 'react';
import { faCheck } from '@fortawesome/free-solid-svg-icons';
import Button from '../../../components/Button.jsx';
import CloseButton from '../../../components/CloseButton.jsx';
import Dialog from '../../../components/Dialog.jsx';
import FontAwesomeIcon from '../../../components/FontAwesomeIcon.jsx';
import PiecePhoto from '../../../components/PiecePhoto.jsx';
import TextLink from '../../../components/TextLink.jsx';
import { CATALOG_LINK } from '../../../constants/navigation.js';
import { useInventory } from '../../../hooks/useInventory.js';
import { classNames } from '../../../utils/classNames.js';
import { getOrderQuestionLink } from '../../../utils/contact.js';
import { formatCurrencyWithCents } from '../../../utils/FormatCurrency.js';
import { formatDate } from '../../../utils/FormatDate.js';
import { pickProducts } from '../../../utils/inventory.js';

const EMAIL_NOTE = 'Your receipt is on its way to your email.';
const STEPS = ['Order received', 'Packed with care', 'On its way'];

function Detail({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-body-sm text-primary-700">{label}</dt>
      <dd className="text-label text-primary-950">{children}</dd>
    </div>
  );
}

function Amount({ label, value, className }) {
  return (
    <div className={classNames('flex items-center justify-between gap-4', className)}>
      <dt>{label}</dt>
      <dd>{formatCurrencyWithCents(value)}</dd>
    </div>
  );
}

function OrderSummary({ order }) {
  const titleId = useId();
  const { products } = useInventory();
  const { productIds, subtotal, shipping, tax, total } = order;
  const amounts = [
    { label: 'Subtotal', value: subtotal },
    { label: 'Shipping', value: shipping },
    { label: 'Tax', value: tax },
  ].filter(({ value }) => value !== undefined);

  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-1.5 border-y border-primary-200 py-2 lg:gap-2 lg:border-b-0 lg:pt-3 lg:pb-0">
      <h3 id={titleId} className="font-display text-h3 text-primary-950">
        Order summary
      </h3>
      <ul className="flex flex-col gap-1.5 lg:gap-2">
        {pickProducts(products, productIds).map(({ id, name, price, thumb, photoAlt }) => (
          <li key={id} className="flex items-center gap-3">
            <PiecePhoto src={thumb} alt={photoAlt} className="size-11 rounded-small p-0.5 lg:size-14" />
            <p className="min-w-0 flex-1 text-label text-primary-950">{name}</p>
            <p>{formatCurrencyWithCents(price)}</p>
          </li>
        ))}
      </ul>
      <dl className="flex flex-col gap-0.5 pt-1 lg:gap-1 lg:pt-2">
        {amounts.map((amount) => (
          <Amount key={amount.label} {...amount} />
        ))}
        <Amount label="Total" value={total} className="font-display text-h3 text-primary-950" />
      </dl>
    </section>
  );
}

// Phones: the steps are side by side, each under its bar. Wide screens: one per line, each beside its bar.
function NextSteps({ className }) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className={classNames('flex flex-col gap-2 rounded-card bg-primary-50 px-4 py-3 lg:gap-4 lg:p-5', className)}>
      <h3 id={titleId} className="text-label text-primary-950">
        What happens next
      </h3>
      <ol className="flex gap-2 text-body-sm text-primary-950 lg:flex-col">
        {STEPS.map((step, index) => (
          <li
            key={step}
            aria-current={index === 0 ? 'step' : undefined}
            className="flex flex-1 flex-col gap-1.5 before:h-1.5 before:rounded-full before:bg-primary-200 aria-[current=step]:before:bg-gold-400 lg:flex-row lg:items-center lg:gap-3 lg:before:h-8 lg:before:w-1.5"
          >
            {step}
          </li>
        ))}
      </ol>
      <p className="text-body-sm">Every piece is packed with care. We&apos;ll email your tracking details as soon as it ships.</p>
    </section>
  );
}

// The window that thanks someone for their order. order: what the backend answers, see makeTestOrder in utils/orders.js.
// It fades in, and rises a little unless animations are turned off on the computer.
export default function OrderReceipt({ order, open, onClose }) {
  const titleId = useId();
  const { orderId, createdAt, total } = order;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={titleId}
      className={classNames(
        'm-auto max-h-[calc(100dvh-3.5rem)] w-[calc(100%-2.25rem)] max-w-130 rounded-window shadow-modal backdrop:bg-primary-950/60 lg:max-w-220 min-[112.5rem]:max-w-250',
        'opacity-0 transition-[opacity,translate,display,overlay] duration-200 ease-out open:opacity-100 starting:open:opacity-0',
        'motion-safe:translate-y-6 motion-safe:duration-300 motion-safe:open:translate-y-0 motion-safe:starting:open:translate-y-6',
      )}
    >
      <div className="flex shrink-0 items-start gap-3 bg-primary-950 px-5 py-4 lg:gap-4 lg:p-6">
        <span aria-hidden="true" className="hidden size-11 shrink-0 place-items-center rounded-full bg-gold-300 text-h3 text-primary-950 lg:grid">
          <FontAwesomeIcon icon={faCheck} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <h2 id={titleId} className="font-display text-h3 text-white lg:text-h2">
            Thank you for your order
          </h2>
          <p className="text-body-sm text-gold-300 lg:hidden">{EMAIL_NOTE}</p>
          <p className="hidden text-gold-300 lg:block">A little wonder is headed your way.</p>
        </div>
        <CloseButton onClick={onClose} />
      </div>

      <div className="grid min-h-0 flex-1 gap-3 overflow-y-auto overscroll-contain px-5 py-3.5 lg:grid-cols-[1fr_18.75rem] lg:gap-6 lg:px-6 lg:py-5">
        <div className="flex flex-col gap-3">
          <dl className="flex justify-between gap-4">
            <Detail label="Order number">#{orderId}</Detail>
            <Detail label="Date">{formatDate(createdAt)}</Detail>
            <Detail label="Total paid">{formatCurrencyWithCents(total)}</Detail>
          </dl>
          <p className="hidden text-body-sm lg:block">{EMAIL_NOTE}</p>
          <OrderSummary order={order} />
        </div>
        <NextSteps />
      </div>

      <div className="flex shrink-0 flex-col items-center gap-2 border-t border-primary-200 px-5 py-3 lg:gap-3 lg:px-6 lg:py-4">
        <Button to={CATALOG_LINK.to} className="w-full">
          Continue browsing
        </Button>
        <TextLink href={getOrderQuestionLink(orderId)}>Questions about your order?</TextLink>
      </div>
    </Dialog>
  );
}
