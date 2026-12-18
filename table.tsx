import React from "react";
import {
  Lightbulb,
  MessagesSquare,
  Vote,
  Gavel,
  LockKeyhole,
  Flag,
} from "lucide-react";
import "./table.css";

const emblems = {
  indice: Lightbulb,
  débat: MessagesSquare,
  vote: Vote,
  verdict: Gavel,
  secret: LockKeyhole,
  hall: Flag,
};
export function Table({ phase, children, practice = false }) {
  const cards = React.Children.toArray(children);
  const middle = Math.ceil(cards.length / 2);
  const Symbol = emblems[phase] || Flag;
  return (
    <div
      className={
        "gametable" +
        (practice ? " trainingtable" : "") +
        (cards.length > 6 ? " fulltable" : "")
      }
      data-phase={phase}
    >
      <div className="felt">
        <div className="bench upper">{cards.slice(0, middle)}</div>
        <div className="rail" aria-hidden="true">
          <span />
          <i />
          <div className="dealer" key={phase}>
            <b>
              <Symbol strokeWidth={2.5} />
            </b>
          </div>
          <i />
          <span />
        </div>
        <div className="bench lower">{cards.slice(middle)}</div>
      </div>
    </div>
  );
}
