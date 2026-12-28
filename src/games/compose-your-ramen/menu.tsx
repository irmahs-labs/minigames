import type { ReactNode } from "react";

import { Icon } from "../../lib/icon";
import { useCopy } from "../../lib/language";
import { COPY, MENU } from "./copy";
import { IngredientIcon } from "./ingredients";
import { BROTHS, NOODLES, TOPPINGS, toggleTopping } from "./ramen";
import type { Bowl, Ingredient } from "./ramen";

interface ChoiceProps {
  item: Ingredient;
  selected: boolean;
  onPick: () => void;
  children: ReactNode;
}

const Choice = ({ item, selected, onPick, children }: ChoiceProps) => {
  const { food } = useCopy(MENU);

  return (
    <button
      type="button"
      className="ramen-choice"
      aria-pressed={selected}
      onClick={onPick}
    >
      {children}
      {food[item]}
      {selected ? (
        <span className="ramen-check">
          <Icon name="check" size={14} weight={3} />
        </span>
      ) : null}
    </button>
  );
};

interface MenuProps {
  bowl: Bowl;
  onChange: (bowl: Bowl) => void;
  onServe: () => void;
}

export const Menu = ({ bowl, onChange, onServe }: MenuProps) => {
  const t = useCopy(COPY);

  return (
    <section className="panel ramen-menu">
      <span className="legend">menu.txt</span>
      <fieldset>
        <legend>{t.broth}</legend>
        <div className="ramen-grid">
          {BROTHS.map((broth) => (
            <Choice
              key={broth}
              item={broth}
              selected={broth === bowl.broth}
              onPick={() => onChange({ ...bowl, broth })}
            >
              <IngredientIcon broth={broth} />
            </Choice>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t.noodles}</legend>
        <div className="ramen-grid ramen-grid--noodles">
          {NOODLES.map((noodles) => (
            <Choice
              key={noodles}
              item={noodles}
              selected={noodles === bowl.noodles}
              onPick={() => onChange({ ...bowl, noodles })}
            >
              <IngredientIcon noodles={noodles} />
            </Choice>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t.toppings}</legend>
        <button
          type="button"
          className="ramen-clear"
          disabled={!bowl.toppings.length}
          onClick={() => onChange({ ...bowl, toppings: [] })}
        >
          {t.clear}
        </button>
        <div className="ramen-grid">
          {TOPPINGS.map((item) => (
            <Choice
              key={item}
              item={item}
              selected={bowl.toppings.includes(item)}
              onPick={() => onChange(toggleTopping(bowl, item))}
            >
              <IngredientIcon topping={item} />
            </Choice>
          ))}
        </div>
      </fieldset>
      <button type="button" className="btn btn--primary" onClick={onServe}>
        {t.serve}
        <Icon name="arrow" size={20} />
      </button>
    </section>
  );
};
