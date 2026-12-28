import { useRef, useState } from "react";

import { Icon } from "../../lib/icon";
import { useCopy } from "../../lib/language";
import { COPY, MENU } from "./copy";
import { IngredientIcon } from "./ingredients";
import { BASE, COMPONENTS, GARNISHES, TOPPINGS, toggleTopping } from "./ramen";
import type { Bowl, Component, Ingredient, Topping } from "./ramen";

interface MenuProps {
  bowl: Bowl;
  onChange: (update: (current: Bowl) => Bowl) => void;
  onServe: () => void;
}

interface ChoicesProps<T extends Ingredient> {
  options: readonly T[];
  selected: readonly T[];
  pick: (item: T) => void;
}

const IngredientLabel = ({ label }: { label: string }) => {
  const split = label.indexOf(" (");

  if (split === -1) {
    return label;
  }

  return (
    <span className="ramen-broth">
      {label.slice(0, split)} <small>{label.slice(split + 1)}</small>
    </span>
  );
};

const Choices = <T extends Ingredient>({
  options,
  selected,
  pick,
}: ChoicesProps<T>) => {
  const { food } = useCopy(MENU);

  return (
    <div className="ramen-grid">
      {options.map((item) => (
        <button
          type="button"
          className="ramen-choice"
          key={item}
          aria-pressed={selected.includes(item)}
          onClick={() => pick(item)}
        >
          <IngredientIcon item={item} />
          <IngredientLabel label={food[item]} />
          {selected.includes(item) ? (
            <span className="ramen-check">
              <Icon name="check" size={14} weight={3} />
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
};

const groups = Object.entries(GARNISHES);

const Toppings = ({ bowl, onChange }: Omit<MenuProps, "onServe">) => {
  const t = useCopy(COPY);
  const { food } = useCopy(MENU);
  const [filter, setFilter] = useState("all");
  const family = useRef<HTMLSelectElement>(null);
  const options = groups.find(([id]) => id === filter)?.[1] ?? TOPPINGS;

  const toggle = (item: Topping) =>
    onChange((current) => toggleTopping(current, item));

  return (
    <>
      <div className="ramen-filter">
        <select
          ref={family}
          aria-label={t.family}
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">
            {t.all} ({TOPPINGS.length})
          </option>
          {Object.entries(t.groups).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="ramen-clear"
          disabled={!bowl.toppings.length}
          onClick={() => onChange((current) => ({ ...current, toppings: [] }))}
        >
          {t.clear}
        </button>
      </div>
      {bowl.toppings.length ? (
        <div className="ramen-picked">
          {bowl.toppings.map((item) => (
            <button
              key={item}
              type="button"
              aria-label={`${t.remove} · ${food[item]}`}
              onClick={({ currentTarget: pill }) => {
                // This pill is about to go: hand its focus to a neighbour, so
                // a keyboard keeps its place.
                const next =
                  pill.nextElementSibling ?? pill.previousElementSibling;

                if (next instanceof HTMLElement) {
                  next.focus();
                } else {
                  family.current?.focus();
                }

                toggle(item);
              }}
            >
              {food[item]} <Icon name="close" size={14} />
            </button>
          ))}
        </div>
      ) : null}
      <Choices
        key={filter}
        options={options}
        selected={bowl.toppings}
        pick={toggle}
      />
    </>
  );
};

export const Menu = ({ bowl, onChange, onServe }: MenuProps) => {
  const t = useCopy(COPY);
  const { food } = useCopy(MENU);
  const [part, setPart] = useState<Component>("broth");

  return (
    <section className="panel ramen-menu">
      <span className="legend">menu.txt</span>
      <fieldset className="ramen-parts" aria-label={t.parts}>
        {COMPONENTS.map((key) => (
          <button
            type="button"
            key={key}
            aria-pressed={part === key}
            onClick={() => setPart(key)}
          >
            <IngredientIcon
              item={
                key === "toppings" ? (bowl.toppings.at(-1) ?? "egg") : bowl[key]
              }
            />
            {t[key]}
          </button>
        ))}
      </fieldset>
      <div className="ramen-category">
        <h2>{t[part]}</h2>
        <span>
          {part === "toppings" ? bowl.toppings.length : food[bowl[part]]}
        </span>
      </div>
      {part === "toppings" ? (
        <Toppings bowl={bowl} onChange={onChange} />
      ) : (
        <Choices
          options={BASE[part]}
          selected={[bowl[part]]}
          pick={(item) => onChange((current) => ({ ...current, [part]: item }))}
        />
      )}
      <button type="button" className="btn btn--primary" onClick={onServe}>
        {t.serve}
        <Icon name="arrow" size={20} />
      </button>
    </section>
  );
};
