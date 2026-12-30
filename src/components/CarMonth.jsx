import { useState } from "react";
import { Link } from "react-router-dom";
import { AskButton } from "./Site";
import RangeCalendar, { sayDate, addDays, daysBetween } from "./RangeCalendar";
import { carTitle, carPath, usd, rateFor, totalFor, bodyOf, monthBands, bodyPrices } from "../lib/carMonth.mjs";

var LENGTHS = [[7, "1 week"], [14, "2 weeks"], [30, "1 month"], [90, "3 months"]];
var BODIES = [["", "All cars"], ["SUV", "SUVs"], ["Convertible", "Convertibles"], ["Coupe", "Coupes"], ["Sedan", "Sedans"]];

export function daysOf(trip){ return daysBetween(trip.from, trip.to) || trip.len; }
export function sayDays(n){ return n + (n === 1 ? " day" : " days"); }
/* The chosen dates follow the client to the page of each car. */
export function carLink(c, trip){ return carPath(c) + "?city=" + encodeURIComponent(c.city) + (trip.from && trip.to ? "&from=" + trip.from + "&to=" + trip.to : ""); }
export function tripAsk(trip){
  return trip.from && trip.to ? "Hi Alfred, I'd like to rent a car in Miami from " + sayDate(trip.from) + " to " + sayDate(trip.to) + " (" + sayDays(daysOf(trip)) + "). Car: , delivery address: "
    : "Hi Alfred, I'd like to rent a car in Miami for " + sayDays(trip.len) + ". Car: , start date: , delivery address: ";
}

function Pills({label, list, value, onPick}){
  return <div className="cm-pills" role="group" aria-label={label}><span>{label}</span>{list.map(function(x){
    return <button key={x[1]} type="button" aria-pressed={value === x[0]} onClick={function(){ onPick(x[0]); }}>{x[1]}</button>; })}</div>;
}
function setLength(trip, onTrip){ return function(n){ onTrip({from:trip.from, to:trip.from ? addDays(trip.from, n) : "", len:n}); }; }

export function MonthPlanner({rows, trip, onTrip}){
  var days = daysOf(trip), set = trip.from && trip.to;
  var low = rows.reduce(function(m, c){ return Math.min(m, totalFor(c, days)); }, Infinity);
  /* The price per day drops at 30 days, so a slightly shorter rental can cost more than a month. */
  var better = set && days > 7 && days < 30 ? rows.filter(function(c){ return totalFor(c, 30) < totalFor(c, days); }).length : 0;
  return <section className="cm cm-plan" id="prices" aria-labelledby="cm-p">
    <h2 id="cm-p">Choose your dates</h2>
    <p className="cm-note">Pick the first and the last day. Every price on this page changes with your dates.</p>
    <Pills label="How long" list={LENGTHS} value={days} onPick={setLength(trip, onTrip)}/>
    <div className="cm-two">
      <RangeCalendar key={trip.reset || 0} from={trip.from} to={trip.to} onChange={function(a, b){ onTrip({from:a, to:b, len:trip.len}); }}/>
      <div className="cm-sum" aria-live="polite">
        <dl><div><dt>Pick up</dt><dd>{trip.from ? sayDate(trip.from, true) : "Choose a day"}</dd></div><div><dt>Return</dt><dd>{trip.to ? sayDate(trip.to, true) : "Choose a day"}</dd></div></dl>
        <p className="big">{sayDays(days)}</p>
        <p>Cars from <b>{usd(low)}</b> in total</p>
        {better > rows.length / 2 && <div className="tip"><p>A full month costs less than {sayDays(days)} on {better} of our {rows.length} cars.</p><button type="button" onClick={function(){ setLength(trip, onTrip)(30); }}>Change to 30 days</button></div>}
        <div className="al-root" data-own-ask=""><AskButton ask={tripAsk(trip)}>{set ? "Ask for these dates" : "Message on WhatsApp"}</AskButton></div>
        <p className="fine">The calendar does not show which cars are taken. Alfred checks that and confirms the final price.</p>
        {trip.from && <button type="button" className="clear" onClick={function(){ onTrip({from:"", to:"", len:30, reset:(trip.reset || 0) + 1}); }}>Clear the dates</button>}
      </div>
    </div>
  </section>;
}

/* Every car with its price for the dates or the length chosen above. */
export function MonthTable({rows, trip, onTrip}){
  var [body, setBody] = useState(""), [all, setAll] = useState(false), days = daysOf(trip);
  var list = rows.filter(function(c){ return !body || bodyOf(c) === body; }), shown = all ? list : list.slice(0, 14);
  return <section className="cm" aria-labelledby="cm-t">
    <h2 id="cm-t">Every car, with its price</h2>
    <p className="cm-note">{trip.from && trip.to ? "From " + sayDate(trip.from) + " to " + sayDate(trip.to) + ". " : ""}Prices are for the car alone, and Alfred confirms the final price for your dates.</p>
    <Pills label="How long" list={LENGTHS} value={days} onPick={setLength(trip, onTrip)}/>
    <Pills label="Type" list={BODIES} value={body} onPick={function(b){ setBody(b); setAll(false); }}/>
    <div className="cm-box"><table>
      <thead><tr><th>Car</th><th>{sayDays(days)}</th><th>Per day</th><th className="hide">One day only</th><th className="hide">Deposit</th></tr></thead>
      <tbody>{shown.map(function(c){ return <tr key={c.id}>
        <td><Link to={carLink(c, trip)}>{carTitle(c)}</Link></td><td><b>{usd(totalFor(c, days))}</b></td><td>{usd(rateFor(c, days))}</td><td className="hide">{usd(c.price_1_day)}</td><td className="hide">{c.deposit ? usd(c.deposit) : "Ask"}</td>
      </tr>; })}</tbody>
    </table></div>
    {shown.length < list.length && <div className="al-root cm-more"><button type="button" className="al-btn glass" onClick={function(){ setAll(true); }}>Show all {list.length} cars</button></div>}
  </section>;
}

export function MonthGuide({rows}){
  return <section className="cm two" aria-label="Monthly prices by budget and type">
    <div><h2>By budget</h2><div className="cm-box"><table><thead><tr><th>For 30 days</th><th>Cars</th><th>For example</th></tr></thead>
      <tbody>{monthBands(rows).map(function(b){ return <tr key={b.label}><td><b>{b.label}</b></td><td>{b.count}</td><td className="wrap">{b.names.join(", ")}</td></tr>; })}</tbody></table></div></div>
    <div><h2>By type</h2><div className="cm-box"><table><thead><tr><th>For 30 days</th><th>Cars</th><th>From</th><th>Typical</th></tr></thead>
      <tbody>{bodyPrices(rows).map(function(b){ return <tr key={b.label}><td><b>{b.label}</b></td><td>{b.count}</td><td>{usd(b.from)}</td><td>{usd(b.typical)}</td></tr>; })}</tbody></table></div></div>
  </section>;
}
