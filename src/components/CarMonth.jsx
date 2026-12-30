import { useState } from "react";
import { Link } from "react-router-dom";
import { carTitle, carPath, usd, rateFor, totalFor, bodyOf, monthBands, bodyPrices } from "../lib/carMonth.mjs";

var LENGTHS = [[7, "1 week"], [14, "2 weeks"], [30, "1 month"], [90, "3 months"]];
var BODIES = [["", "All cars"], ["SUV", "SUVs"], ["Convertible", "Convertibles"], ["Coupe", "Coupes"], ["Sedan", "Sedans"]];

function Pills({label, list, value, onPick}){
  return <div className="cm-pills" role="group" aria-label={label}><span>{label}</span>{list.map(function(x){
    return <button key={x[1]} type="button" aria-pressed={value === x[0]} onClick={function(){ onPick(x[0]); }}>{x[1]}</button>; })}</div>;
}

/* Every car with its price for the length you choose. */
export function MonthTable({rows}){
  var [days, setDays] = useState(30), [body, setBody] = useState(""), [all, setAll] = useState(false);
  var list = rows.filter(function(c){ return !body || bodyOf(c) === body; });
  var shown = all ? list : list.slice(0, 14), name = LENGTHS.filter(function(l){ return l[0] === days; })[0][1];
  return <section className="cm" aria-labelledby="cm-t">
    <h2 id="cm-t">Every car, with its price</h2>
    <p className="cm-note">Choose how long you need it. Prices are for the car alone, and Alfred confirms the final price for your dates.</p>
    <Pills label="How long" list={LENGTHS} value={days} onPick={setDays}/>
    <Pills label="Type" list={BODIES} value={body} onPick={function(b){ setBody(b); setAll(false); }}/>
    <div className="cm-box"><table>
      <thead><tr><th>Car</th><th>{name}</th><th>Per day</th><th className="hide">One day only</th><th className="hide">Deposit</th></tr></thead>
      <tbody aria-live="polite">{shown.map(function(c){ return <tr key={c.id}>
        <td><Link to={carPath(c)}>{carTitle(c)}</Link></td><td><b>{usd(totalFor(c, days))}</b></td><td>{usd(rateFor(c, days))}</td><td className="hide">{usd(c.price_1_day)}</td><td className="hide">{c.deposit ? usd(c.deposit) : "Ask"}</td>
      </tr>; })}</tbody>
    </table></div>
    {shown.length < list.length && <div className="al-root cm-more"><button type="button" className="al-btn glass" onClick={function(){ setAll(true); }}>Show all {list.length} cars</button></div>}
  </section>;
}

export function MonthGuide({rows}){
  return <section className="cm two" aria-label="Monthly prices by budget and type">
    <div><h2>By budget</h2><div className="cm-box"><table><thead><tr><th>For 30 days</th><th>Cars</th><th>For example</th></tr></thead>
      <tbody>{monthBands(rows).map(function(b){ return <tr key={b.label}><td><b>{b.label}</b></td><td>{b.count}</td><td className="wrap">{b.names.join(", ")}</td></tr>; })}</tbody></table></div></div>
    <div><h2>By type</h2><div className="cm-box"><table><thead><tr><th>Type</th><th>Cars</th><th>From</th><th>Typical</th></tr></thead>
      <tbody>{bodyPrices(rows).map(function(b){ return <tr key={b.label}><td><b>{b.label}</b></td><td>{b.count}</td><td>{usd(b.from)}</td><td>{usd(b.typical)}</td></tr>; })}</tbody></table></div></div>
  </section>;
}
