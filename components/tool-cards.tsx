"use client";

import type {
  ExchangeResult,
  ReplacementResult,
  ReturnResult,
  ToolResponse,
  TrackingResult,
} from "@/lib/tools";

type BaseToolEvent = {
  id: string;
  input: Record<string, unknown>;
};

export type ToolEvent =
  | (BaseToolEvent & { name: "lookupOrder"; result: ToolResponse<TrackingResult> })
  | (BaseToolEvent & { name: "startReturn"; result: ToolResponse<ReturnResult> })
  | (BaseToolEvent & { name: "startExchange"; result: ToolResponse<ExchangeResult> })
  | (BaseToolEvent & {
      name: "approveReplacement";
      result: ToolResponse<ReplacementResult>;
    });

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
      return (
        <div className="rounded-xl border bg-white p-4 text-sm shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Tracking
              </p>
              <p className="mt-1 font-semibold">{result.data.orderNumber}</p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700">
              {result.data.status.replaceAll("_", " ")}
            </span>
          </div>
          {result.data.shipment ? (
            <div className="mt-4 space-y-2">
              <CardRow label="Carrier" value={result.data.shipment.carrier} />
              <CardRow label="Tracking" value={result.data.shipment.trackingNumber} />
              <CardRow
                label="Estimated delivery"
                value={result.data.shipment.estimatedDelivery}
              />
              <CardRow label="Latest update" value={result.data.shipment.lastEvent} />
            </div>
          ) : (
            <p className="mt-4 text-muted-foreground">
              This order does not have shipment details yet.
            </p>
          )}
        </div>
      );
    case "startReturn":
      return (
        <div className="rounded-xl border bg-white p-4 text-sm shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Return started
          </p>
          <p className="mt-1 font-semibold">{result.data.confirmationNumber}</p>
          <div className="mt-4 space-y-2">
            <CardRow label="Refund timing" value={result.data.refundTiming} />
            <CardRow label="Refund estimate" value={`$${result.data.refundEstimate}`} />
          </div>
          <a
            className="mt-4 inline-flex rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
            href={result.data.labelUrl}
            target="_blank"
            rel="noreferrer"
          >
            Download label
          </a>
        </div>
      );
    case "startExchange":
      return (
        <div className="rounded-xl border bg-white p-4 text-sm shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Exchange confirmed
          </p>
          <p className="mt-1 font-semibold">{result.data.confirmationNumber}</p>
          <div className="mt-4 space-y-2">
            <CardRow label="Original size" value={result.data.oldSize} />
            <CardRow label="New size" value={result.data.newSize} />
            <CardRow label="Ships" value={result.data.shipsBy} />
          </div>
        </div>
      );
    case "approveReplacement":
      return (
        <div className="rounded-xl border bg-white p-4 text-sm shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Replacement approved
          </p>
          <p className="mt-1 font-semibold">{result.data.confirmationNumber}</p>
          <div className="mt-4 space-y-2">
            <CardRow label="Item" value={result.data.sku} />
            <CardRow label="Ships" value={result.data.replacementEta} />
            <CardRow label="Confirmation" value={result.data.note} />
          </div>
        </div>
      );
  }
}

function CardRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium">{value}</dd>
    </div>
  );
}
