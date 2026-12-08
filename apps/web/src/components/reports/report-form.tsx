"use client";

import { useActionState, useMemo, useState } from "react";
import {
  createFoundReportAction,
  createLostReportAction,
  type ReportActionState,
} from "@/app/actions/reports";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type Category = { id: string; name: string; slug: string };
type Location = { id: string; name: string; building: string | null };

const initial: ReportActionState = {};

export function LostReportForm({
  categories,
  locations,
}: {
  categories: Category[];
  locations: Location[];
}) {
  const clientRequestId = useMemo(() => crypto.randomUUID(), []);
  const [state, action, pending] = useActionState(
    createLostReportAction,
    initial
  );

  return (
    <ReportFields
      kind="lost"
      action={action}
      pending={pending}
      state={state}
      clientRequestId={clientRequestId}
      categories={categories}
      locations={locations}
    />
  );
}

export function FoundReportForm({
  categories,
  locations,
}: {
  categories: Category[];
  locations: Location[];
}) {
  const clientRequestId = useMemo(() => crypto.randomUUID(), []);
  const [state, action, pending] = useActionState(
    createFoundReportAction,
    initial
  );

  return (
    <ReportFields
      kind="found"
      action={action}
      pending={pending}
      state={state}
      clientRequestId={clientRequestId}
      categories={categories}
      locations={locations}
    />
  );
}

function ReportFields({
  kind,
  action,
  pending,
  state,
  clientRequestId,
  categories,
  locations,
}: {
  kind: "lost" | "found";
  action: (payload: FormData) => void;
  pending: boolean;
  state: ReportActionState;
  clientRequestId: string;
  categories: Category[];
  locations: Location[];
}) {
  const [previews, setPreviews] = useState<string[]>([]);

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="client_request_id" value={clientRequestId} />
      <Badge variant="outline">
        {kind === "lost" ? "Lost report" : "Found report"} · server-validated
      </Badge>

      <Field label="Item name" name="title" required placeholder="Blue insulated water bottle" />
      <div className="space-y-1.5">
        <label className="text-sm font-medium" htmlFor="category_id">
          Category
        </label>
        <select
          id="category_id"
          name="category_id"
          required
          className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
        >
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-1.5">
        <label className="text-sm font-medium" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          required
          minLength={10}
          rows={4}
          className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
          placeholder={
            kind === "lost"
              ? "Dark blue bottle with a dent near the cap..."
              : "Found near cafeteria — navy metal flask..."
          }
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Colour" name="color" placeholder="Navy blue" />
        <Field label="Brand (if known)" name="brand" placeholder="Hydro Flask" />
      </div>
      <Field
        label="Distinctive attributes"
        name="distinctive_features"
        placeholder="Dented lid, sticker on side"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium" htmlFor="location_id">
            {kind === "lost" ? "Last seen location" : "Found location"}
          </label>
          <select
            id="location_id"
            name="location_id"
            className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm"
          >
            <option value="">Select campus location</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
                {l.building ? ` (${l.building})` : ""}
              </option>
            ))}
          </select>
        </div>
        <Field
          label="Location notes"
          name="location_text"
          placeholder="Near the south entrance"
        />
      </div>
      <Field
        label={kind === "lost" ? "Date and approximate time lost" : "Found date and time"}
        name={kind === "lost" ? "lost_at" : "found_at"}
        type="datetime-local"
      />
      {kind === "found" ? (
        <Field
          label="Storage / handover location"
          name="storage_location"
          placeholder="Security desk"
        />
      ) : null}
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_sensitive" className="rounded border-border" />
        Mark as sensitive (IDs, phones, wallet contents — limited public disclosure)
      </label>

      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="images">
          Photographs (max 5, 8MB each)
        </label>
        <input
          id="images"
          name="images"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic"
          multiple
          className="block w-full text-sm"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []).slice(0, 5);
            setPreviews(files.map((f) => URL.createObjectURL(f)));
          }}
        />
        {previews.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {previews.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src}
                src={src}
                alt="Upload preview"
                className="aspect-square rounded-xl object-cover border border-border"
              />
            ))}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
            Drag files into the picker above for preview before upload.
          </p>
        )}
      </div>

      {state.error ? (
        <p className="rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
          {state.success}
          {state.reportId ? ` (ID ${state.reportId.slice(0, 8)}…)` : null}
        </p>
      ) : null}

      <Button type="submit" disabled={pending}>
        {pending ? "Submitting…" : "Submit report"}
      </Button>
    </form>
  );
}

function Field(props: {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium" htmlFor={props.name}>
        {props.label}
      </label>
      <input
        id={props.name}
        name={props.name}
        type={props.type ?? "text"}
        required={props.required}
        placeholder={props.placeholder}
        className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary"
      />
    </div>
  );
}
