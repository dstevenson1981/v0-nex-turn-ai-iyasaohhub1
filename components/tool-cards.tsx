"use client";

import type {
  ExchangeResult,
  ReplacementResult,
  ReturnResult,
  ToolResponse,
  TrackingResult,
} from "@/lib/tools";

export type ToolEvent = {
  id: string;
  input: Record<string, unknown>;
} & (
  | { name: "lookupOrder"; result: ToolResponse<TrackingResult> }
  | { name: "startReturn"; result: ToolResponse<ReturnResult> }
  | { name: "startExchange"; result: ToolResponse<ExchangeResult> }
  | { name: "approveReplacement"; result: ToolResponse<ReplacementResult> }
);

type ToolCardProps = {
  event: ToolEvent;
};

export function ToolCard({ event }: ToolCardProps) {
  const { result } = event;

  if (!result.ok) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-950">
        <p className="font-semibold">Unable to complete that request</p>
        <p className="mt-1">{result.error.message}</p>
      </div>
    );
  }

  switch (event.name) {
    case "lookupOrder":
      return <TrackingCard result={event.result.data} />;
    case "startReturn":
      return <ReturnCard result={event.result.data} />;
    case "startExchange":
      return <ExchangeCard result={event.result.data} />;
    case "approveReplacement":
      return <ReplacementCard result={event.result.data} />;
  }
}

function TrackingCard({ result }: { result: TrackingResult }) {
  return (
    <div className="rounded-xl border bg-white p-4 text-sm shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Tracking
          </p>
          <p className="mt-1 font-semibold">{result.orderNumber}</p>
        </div>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700">
          {result.status.replaceAll("_", " ")}
        </span>
      </div>
      <div className="mt-4 space-y-2">
        <CardRow label="Carrier" value={result.shipment.carrier} />
        <CardRow label="Tracking" value={result.shipment.trackingNumber} />
        <CardRow label="Estimated delivery" value={result.shipment.estimatedDelivery} />
        <CardRow label="Latest update" value={result.shipment.lastEvent} />
      </div>
    </div>
  );
}

function ReturnCard({ result }: { result: ReturnResult }) {
  return (
    <div className="rounded-xl border bg-white p-4 text-sm shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Return started
      </p>
      <p className="mt-1 font-semibold">{result.confirmationNumber}</p>
      <div className="mt-4 space-y-2">
        <CardRow label="Refund timing" value={result.refundTiming} />
        <CardRow label="Refund estimate" value={`$${result.refundEstimate}`} />
      </div>
      <a
        className="mt-4 inline-flex rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
        href={result.labelUrl}
        target="_blank"
        rel="noreferrer"
      >
        Download label
      </a>
    </div>
  );
}

function ExchangeCard({ result }: { result: ExchangeResult }) {
  return (
    <div className="rounded-xl border bg-white p-4 text-sm shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Exchange confirmed
      </p>
      <p className="mt-1 font-semibold">{result.confirmationNumber}</p>
      <div className="mt-4 space-y-2">
        <CardRow label="Original size" value={result.oldSize} />
        <CardRow label="New size" value={result.newSize} />
        <CardRow label="Ships" value={result.shipsBy} />
      </div>
    </div>
  );
}

function ReplacementCard({ result }: { result: ReplacementResult }) {
  return (
    <div className="rounded-xl border bg-white p-4 text-sm shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Replacement approved
      </p>
      <p className="mt-1 font-semibold">{result.confirmationNumber}</p>
      <div className="mt-4 space-y-2">
        <CardRow label="Item" value={result.sku} />
        <CardRow label="Ships" value={result.replacementEta} />
        <CardRow label="Confirmation" value={result.note} />
      </div>
    </div>
  );
}

function CardRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
