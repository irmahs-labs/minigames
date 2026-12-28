import { useEffect, useRef, useState } from "react";

import { Icon } from "../../lib/icon";
import { useCopy } from "../../lib/language";
import { Chef, RamenBowl } from "./bowl";
import { COPY, MENU, recipe } from "./copy";
import { Menu } from "./menu";
import {
  PLAIN,
  STARTER,
  randomBowl,
  serve,
  specialty,
  startShift,
} from "./ramen";
import type { Bowl, Result } from "./ramen";

import "./ramen.css";

const Verdict = ({ bowl, result }: { bowl: Bowl; result: Result | null }) => {
  const t = useCopy(COPY);
  const { food, tasting } = useCopy(MENU);

  if (!result) {
    const [title, comment] = tasting[specialty(bowl)];

    return (
      <>
        <h2 id="served">{title}</h2>
        <p>{comment}</p>
        <p className="page__sub">{recipe(bowl, food)}</p>
      </>
    );
  }

  const { add, correct, done, next, remove } = result;
  const message = correct ? t.perfect : t.change;

  return (
    <>
      <h2 id="served">{done ? t.done : message}</h2>
      {add.length ? (
        <p>
          {t.add} · {add.map((item) => food[item]).join(", ")}
        </p>
      ) : null}
      {remove.length ? (
        <p>
          {t.remove} · {remove.map((item) => food[item]).join(", ")}
        </p>
      ) : null}
      <p>
        {done
          ? t.score(next.served, next.tickets.length)
          : t.tries(next.served)}
      </p>
    </>
  );
};

interface ServedProps {
  bowl: Bowl;
  result: Result | null;
  onClose: (newBowl: boolean) => void;
}

const Served = ({ bowl, result, onClose }: ServedProps) => {
  const dialog = useRef<HTMLDialogElement>(null);
  const t = useCopy(COPY);
  const { food } = useCopy(MENU);
  const next = result?.correct ? t.next : t.retry;

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="result ramen-result"
      aria-labelledby="served"
      onClose={(event) => onClose(event.currentTarget.returnValue === "new")}
    >
      <form method="dialog" className="panel result__panel">
        <span className="legend">chef.log</span>
        <Chef />
        <Verdict bowl={bowl} result={result} />
        <RamenBowl bowl={bowl} label={recipe(bowl, food)} />
        <div className="result__actions">
          {result ? (
            <button type="submit" className="btn btn--primary">
              {result.done ? t.replay : next}
            </button>
          ) : (
            <>
              <button type="submit" className="btn btn--primary">
                {t.edit}
              </button>
              <button type="submit" className="btn" value="new">
                {t.another}
              </button>
            </>
          )}
        </div>
      </form>
    </dialog>
  );
};

const ComposeYourRamen = () => {
  const [free, setFree] = useState(STARTER);
  const [shift, setShift] = useState(startShift);
  const [takingOrders, setTakingOrders] = useState(false);
  const [served, setServed] = useState(false);
  const t = useCopy(COPY);
  const { food } = useCopy(MENU);
  const bowl = takingOrders ? shift.bowl : free;
  const order = takingOrders ? shift.tickets[shift.index] : null;
  const result = served && takingOrders ? serve(shift) : null;

  const changeBowl = (update: (current: Bowl) => Bowl) => {
    if (takingOrders) {
      setShift((current) => ({ ...current, bowl: update(current.bowl) }));
    } else {
      setFree(update);
    }
  };

  const finish = (newBowl: boolean) => {
    setServed(false);

    if (result) {
      setShift(result.done ? startShift() : result.next);
    } else if (newBowl) {
      setFree(PLAIN);
    }
  };

  return (
    <main className="page">
      <div className="ramen">
        <section className="panel ramen-counter">
          <span className="legend">ramen.svg</span>
          <div className="ramen-toolbar">
            <div className="picker">
              <button
                type="button"
                className="picker__option"
                aria-pressed={!takingOrders}
                onClick={() => setTakingOrders(false)}
              >
                {t.free}
              </button>
              <button
                type="button"
                className="picker__option"
                aria-pressed={takingOrders}
                onClick={() => setTakingOrders(true)}
              >
                {t.orders}
              </button>
            </div>
            {takingOrders ? (
              <strong>{t.tries(shift.served)}</strong>
            ) : (
              <button
                type="button"
                className="btn"
                onClick={() => setFree(randomBowl(4))}
              >
                <Icon name="shuffle" size={18} /> {t.random}
              </button>
            )}
          </div>
          <RamenBowl bowl={bowl} label={recipe(bowl, food)} />
          <div className="ramen-ticket" aria-live="polite">
            <Chef />
            <div>
              <h2>
                {order
                  ? t.ticket(shift.index + 1, shift.tickets.length)
                  : t.chef}
              </h2>
              {order ? recipe(order, food) : t.intro}
            </div>
          </div>
        </section>
        <Menu
          bowl={bowl}
          onChange={changeBowl}
          onServe={() => setServed(true)}
        />
      </div>
      {served ? <Served bowl={bowl} result={result} onClose={finish} /> : null}
    </main>
  );
};

export default ComposeYourRamen;
