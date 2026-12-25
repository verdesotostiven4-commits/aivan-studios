// Run with Node 22.14+ using node --experimental-strip-types --test tests/first-contact.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { empty, parseAnswers, toLead, readDetails, checkStep, areas, islands, locations, platforms, offline, limits } from "../lib/first-contact.ts";

const sample = {
  ...empty, businessName: "Ejemplo", industry: "Clases de pintura", value: "Iniciación",
  difference: "Talleres al aire libre", island: islands[0], location: locations[1],
  networks: platforms.slice(0,4), website: "@ejemplo, ejemplo.test", challenge: "Recibir más visitas",
  goal: "Aumentar las reservas", productFocus: "Sesiones individuales", competitors: "Otros talleres",
  area: areas[1], phone: "+593 99 000 0000", name: "Ejemplo", privacyAccepted: true,
};

test("Todas las respuestas se conservan con el formato del panel", () => {
  const saved = toLead(parseAnswers(sample));
  assert.ok(!("email" in saved));
  assert.equal(saved.industry,sample.industry);
  assert.equal(saved.productFocus,sample.productFocus);
  assert.equal(saved.city,sample.island);
  assert.equal(saved.website,sample.website);
  assert.equal(saved.service,"aimark");
  assert.equal(saved.phone,sample.phone);
  const detail = readDetails(saved.challenge,saved.goal);
  for (const k of ["challenge","value","difference","competitors","goal","location","area"]) assert.equal(detail[k],sample[k]);
  assert.equal(detail.networks, sample.networks.join(", "));
  assert.equal(readDetails("Un reto del formulario anterior", "Un objetivo"),null);
});

test("Sin redes y con ubicación, modalidad o área personalizada", () => {
  const draft = {...sample, island:"Otro", location:"Otro", area:"Otro", networks:[offline]};
  assert.equal(parseAnswers(draft),null);
  const saved = toLead(parseAnswers({...draft, islandOther:"Floreana", locationOther:"Itinerante", areaOther:"Señalética"}));
  assert.equal(saved.website,"");
  assert.equal(saved.city,"Floreana");
  assert.deepEqual(saved.networks,[]);
  const detail=readDetails(saved.challenge,saved.goal);
  assert.equal(detail.networks,offline);
  assert.equal(detail.location,"Itinerante");
  assert.equal(detail.area,"Señalética");
});

test("Respeta los límites del servicio y los saltos de línea no cambian el orden", () => {
  const filled={...sample, location:"Otro", area:"Otro", island:"Otro"};
  for(const [k,v] of Object.entries(limits)) if(k!=="phone") filled[k]="ó".repeat(v);
  const saved=toLead(parseAnswers(filled));
  assert.ok(saved.challenge.length<=900 && saved.goal.length<=900);
  assert.equal(readDetails(saved.challenge,saved.goal).competitors,filled.competitors);
  const multiline=toLead(parseAnswers({...sample,goal:"Objetivo\nModalidad: libre"}));
  assert.equal(readDetails(multiline.challenge,multiline.goal).goal,"Objetivo Modalidad: libre");
  assert.equal(parseAnswers({...filled,challenge:filled.challenge+"!"}),null);
});

test("Pasos inválidos, datos incompletos, red excluyente y consentimiento", () => {
  for(const patch of [{phone:"hola"},{name:""},{businessName:""},{networks:[]},{networks:["Instagram",offline]},
    {networks:["otra"]},{privacyAccepted:false},{area:"Otra cosa"},{goal:""},{website:""},{networks:[1]}]) {
    assert.equal(parseAnswers({...sample,...patch}),null);
  }
  for(const phone of ["0990000000","593990000000","+34 633 000 000"]) assert.equal(checkStep({...sample,phone},3),"");
});
