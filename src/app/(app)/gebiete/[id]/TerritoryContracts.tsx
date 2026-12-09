"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sheet } from "@/components/Sheet";
import { SheetInfo } from "@/components/Info";
import { useToast } from "@/components/Toast";
import { Cell, ListLabel, Segmented } from "@/components/ui";
import { IconBolt, IconCalculator, IconFlame, IconPencil, IconPlus } from "@/components/icons";
import { ContractFields, contractLabel } from "@/components/tariff/ContractFields";
import {
  COMPARE_SPARTE_LABEL,
  COMPARE_SPARTEN,
  MAX_TERRITORY_CONTRACTS,
  eur,
  numberText,
  readPrice,
  type CompareSparte,
  type CompareTariffOption,
  type TerritoryContract,
} from "@/lib/tariff-compare";
import { territoryContractDraft, type ContractDraft } from "@/lib/tariff-memory";

interface Row {
  sparte: CompareSparte;
  draft: ContractDraft;
}

let sequence = 0;
function newKey(): string {
  sequence += 1;
  return `t${Date.now().toString(36)}${sequence.toString(36)}`;
}

function emptyRow(sparte: CompareSparte): Row {
  return {
    sparte,
    draft: { key: newKey(), provider: "", name: "", tariffId: null, unit: "month", base: "", ct: "", bonus: "" },
  };
}

const blank = (draft: ContractDraft) => !contractLabel(draft) && !draft.ct.trim() && !draft.base.trim() && !draft.bonus.trim();

/** "36,57 ct/kWh · 10,05 €/Monat · 80 € Bonus" */
function priceLine(contract: TerritoryContract): string {
  return [
    `${numberText(contract.ct)} ct/kWh`,
    contract.baseYear > 0 ? `${eur(contract.baseYear / 12)}/Monat` : "ohne Grundpreis",
    contract.bonus > 0 ? `${eur(contract.bonus)} Bonus` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * Bis zu drei Vertraege fuers Gebiet: Tarife mit den Preisen vor Ort. Im
 * Tarifvergleich - beim Klinken wie auf der Seite - stehen sie gleich als
 * neue Tarife da; der Schnellvergleich oeffnet ihn fuer dieses Gebiet.
 */
export function TerritoryContracts({
  territoryId,
  contracts,
  tariffs,
  canEdit,
}: {
  territoryId: number;
  contracts: TerritoryContract[];
  /** Tarife der Provisionsliste zum Auswaehlen - nur mit Bearbeitungsrecht */
  tariffs: CompareTariffOption[];
  canEdit: boolean;
}) {
  const [editing, setEditing] = useState(false);

  return (
    <section>
      <ListLabel info="gebiete.vertraege">Verträge im Gebiet</ListLabel>
      {contracts.length > 0 ? (
        <ul className="list list-icons">
          {contracts.map((contract, index) => (
            <li key={index}>
              <Cell
                icon={
                  <span className="glyph">
                    {contract.sparte === "GAS" ? <IconFlame className="h-4 w-4" /> : <IconBolt className="h-4 w-4" />}
                  </span>
                }
                title={contractLabel(contract) || `Vertrag ${index + 1}`}
                subtitle={priceLine(contract)}
                wrap
                detail={COMPARE_SPARTE_LABEL[contract.sparte]}
              />
            </li>
          ))}
        </ul>
      ) : (
        <ul className="list">
          <li>
            <Cell
              title="Noch keine Verträge"
              subtitle={`Bis zu ${MAX_TERRITORY_CONTRACTS} Tarife mit den Preisen vor Ort – im Vergleich stehen sie gleich bereit`}
              wrap
              onClick={canEdit ? () => setEditing(true) : undefined}
              chevron={canEdit}
            />
          </li>
        </ul>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        {contracts.length > 0 && (
          <Link href={`/tarifvergleich?gebiet=${territoryId}`} className="btn btn-primary btn-sm">
            <IconCalculator className="h-4 w-4" />
            Schnellvergleich
          </Link>
        )}
        {canEdit && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
            {contracts.length > 0 ? <IconPencil className="h-4 w-4" /> : <IconPlus className="h-4 w-4" />}
            {contracts.length > 0 ? "Verträge bearbeiten" : "Verträge hinterlegen"}
          </button>
        )}
      </div>
      {editing && (
        <ContractsSheet
          territoryId={territoryId}
          contracts={contracts}
          tariffs={tariffs}
          onClose={() => setEditing(false)}
        />
      )}
    </section>
  );
}

function ContractsSheet({
  territoryId,
  contracts,
  tariffs,
  onClose,
}: {
  territoryId: number;
  contracts: TerritoryContract[];
  tariffs: CompareTariffOption[];
  onClose: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const [rows, setRows] = useState<Row[]>(() =>
    contracts.length > 0
      ? contracts.map((contract) => ({ sparte: contract.sparte, draft: territoryContractDraft(contract, newKey()) }))
      : [emptyRow("STROM")],
  );
  const [saving, setSaving] = useState(false);

  const checks = rows.map((row) => readPrice(row.draft, row.draft.unit, row.sparte));
  const filled = rows.map((row, index) => ({ row, check: checks[index] })).filter(({ row }) => !blank(row.draft));
  const problem = filled.find(({ row, check }) => !check.ok || !contractLabel(row.draft));
  const problemText = problem
    ? !contractLabel(problem.row.draft)
      ? "Anbieter oder Tarif eintragen"
      : "Arbeitspreis eintragen"
    : null;

  function patch(key: string, change: { sparte?: CompareSparte; draft?: Partial<ContractDraft> }) {
    setRows((current) =>
      current.map((row) =>
        row.draft.key === key
          ? { sparte: change.sparte ?? row.sparte, draft: { ...row.draft, ...change.draft } }
          : row,
      ),
    );
  }

  async function save() {
    if (problem) return;
    setSaving(true);
    const body = filled.map(({ row, check }) => ({
      sparte: row.sparte,
      provider: row.draft.provider,
      name: row.draft.name,
      tariffId: row.draft.tariffId,
      baseYear: check.ok ? check.price.baseYear : 0,
      ct: check.ok ? check.price.ct : 0,
      bonus: check.ok ? check.price.bonus : 0,
    }));
    const response = await fetch(`/api/territories/${territoryId}/contracts`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ contracts: body }),
    }).catch(() => null);
    setSaving(false);
    if (!response?.ok) {
      const data = await response?.json().catch(() => ({}));
      toast(data?.error ?? "Verträge nicht gespeichert");
      return;
    }
    toast(body.length > 0 ? "Verträge gespeichert" : "Verträge entfernt");
    router.refresh();
    onClose();
  }

  return (
    <Sheet
      title="Verträge im Gebiet"
      subtitle={`Bis zu ${MAX_TERRITORY_CONTRACTS} Tarife mit den Preisen vor Ort`}
      width="lg"
      onClose={onClose}
      action={<SheetInfo id="gebiete.vertraege" />}
      footer={
        <div className="space-y-2">
          <button
            type="button"
            className="btn btn-primary btn-lg btn-block"
            onClick={save}
            disabled={saving || problem !== undefined}
          >
            {saving ? "Speichert …" : "Speichern"}
          </button>
          {problemText && <p className="text-center text-footnote text-muted">{problemText}</p>}
        </div>
      }
    >
      <div className="space-y-4">
        {rows.map((row, index) => (
          <div key={row.draft.key}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="list-label m-0">Vertrag {index + 1}</p>
              <div className="w-40">
                <Segmented<CompareSparte>
                  ariaLabel={`Vertrag ${index + 1}: Sparte`}
                  value={row.sparte}
                  onChange={(sparte) =>
                    // Andere Sparte: ein Tarif der Liste passt dann nicht mehr.
                    patch(row.draft.key, {
                      sparte,
                      draft: row.draft.tariffId !== null ? { tariffId: null } : {},
                    })
                  }
                  options={COMPARE_SPARTEN.map((value) => ({ value, label: COMPARE_SPARTE_LABEL[value] }))}
                />
              </div>
            </div>
            <ContractFields
              contract={row.draft}
              check={checks[index]}
              kwh={null}
              options={tariffs.filter((tariff) => tariff.sparte === row.sparte)}
              label={`Vertrag ${index + 1}`}
              placeholder={tariffs.length > 0 ? "Tarif suchen oder Anbieter" : "Anbieter und Tarif"}
              onChange={(change) => patch(row.draft.key, { draft: change })}
              onPick={(option) =>
                patch(row.draft.key, { draft: { provider: option.provider, name: option.name, tariffId: option.id } })
              }
              onRemove={() => setRows((current) => current.filter((other) => other.draft.key !== row.draft.key))}
            />
          </div>
        ))}
        {rows.length === 0 && (
          <p className="px-1 text-footnote text-muted">Keine Verträge – Speichern entfernt alle aus dem Gebiet.</p>
        )}
        {rows.length < MAX_TERRITORY_CONTRACTS && (
          <button
            type="button"
            className="chip"
            onClick={() => setRows((current) => [...current, emptyRow(current.at(-1)?.sparte ?? "STROM")])}
          >
            <IconPlus className="h-4 w-4" />
            Vertrag
          </button>
        )}
        <p className="list-footer">
          Preise vom Portal für dieses Gebiet. Im Tarifvergleich stehen die Verträge gleich als neue Tarife da – beim
          Klinken und im Schnellvergleich.
        </p>
      </div>
    </Sheet>
  );
}
