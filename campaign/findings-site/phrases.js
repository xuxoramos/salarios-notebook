// Data-driven Spanish phrasing shared by index.html and report.html. Any sentence whose
// wording depends on the data (multipliers, "uno de cada N", whether an interval clears
// zero, whether a difference is significant) is built here from window.SG_DATA, so it
// follows the dump instead of being hardcoded. Single source for these claims.
var SG_PH = (function () {
  var W = { 2: "dos", 3: "tres", 4: "cuatro", 5: "cinco", 6: "seis", 7: "siete", 8: "ocho", 9: "nueve", 10: "diez" };
  function word(n) { return W[n] || String(n); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // 26 -> "uno de cada cuatro"
  function oneIn(pct, fem) { return (fem ? "una" : "uno") + " de cada " + word(Math.round(100 / pct)); }
  // 3.2 -> "más de tres veces", 4.1 -> "unas cuatro veces"
  function times(m) { var f = Math.floor(m); return (m - f >= 0.15) ? "más de " + word(f) + " veces" : "unas " + word(Math.round(m)) + " veces"; }

  // Adjusted gender residual (analytic HC3 robust CI and p). Wording follows p in three bands,
  // so a residual that hovers around 0.05 does not flip its story with every dump.
  function residual(R) {
    var ci = R.adjusted_ci_hc3, pt = Math.round(R.adjusted_point), p = R.adjusted_p;
    var state = p < 0.01 ? "clear" : p < 0.10 ? "edge" : "none";
    var range = "IC 95% " + ci[0] + "% a " + ci[1] + "%";
    var bounds = "El efecto del género queda acotado entre ~" + R.bounds_lower + "% emparejando todo y " + R.bounds_upper + "% sin ajustar.";
    return {
      cap: "Brecha ajustada, por conjunto de controles. Con todo ajustado queda ~" + pt + "% (" + range + ", p=" + p + "). Estable entre tipos de cambio 17 y 20.",
      line: {
        clear: "Ese ~" + pt + "% se distingue del cero, pero es chico, así que no lo convertimos en pesos. ",
        edge: "Ese ~" + pt + "% está en el límite de distinguirse del cero. Es una señal chica e imprecisa, así que no la convertimos en pesos. ",
        none: "Ese ~" + pt + "% no se distingue del cero, así que no afirmamos un castigo fijo por el mismo trabajo. "
      }[state] + bounds + " La brecha es, sobre todo, de progresión.",
      method: "La brecha de género es el único punto con un modelo de controles. " + bounds + " El residuo totalmente ajustado, de ~" + pt + "%, "
        + { clear: "se distingue del cero", edge: "está en el límite de distinguirse del cero", none: "no se distingue del cero" }[state]
        + " (" + range + "). Es chico e impreciso, por eso no se convierte a pesos."
        + " Controlar por nivel y rol, que en parte son consecuencia del mismo sesgo, probablemente subestima el efecto."
        + " No lo llamamos discriminación probada. También contiene factores que la encuesta no mide."
    };
  }

  // Certification premium. Wording switches on whether its bootstrap CI clears zero.
  function certs(C) {
    var clears = C.pct_ci[0] > 0;
    return {
      title: clears ? "Certificarse se nota, pero poco" : "¿Certificarse paga? No está claro",
      line: clears
        ? "Tener al menos una certificación activa se asocia con un sueldo más alto. La diferencia es modesta. No es la transformación que venden los cursos."
        : "Quien tiene una certificación activa reporta una mediana " + C.pct_delta + "% más alta. La diferencia es chica y su margen de error incluye el cero. No es la transformación que venden los cursos.",
      ci: "IC 95% de la diferencia " + String(C.pct_ci[0]).replace("-", "−") + "% a " + C.pct_ci[1] + "%."
    };
  }

  // Agentic-coding adoption by gender among developers. Wording switches on Fisher's exact p.
  function aiGender(A) {
    var base = "Entre quienes desarrollan software, " + A.men_pct + "% de los hombres ya instruye a los agentes, contra " + A.women_pct + "% de las mujeres. ";
    return A.fisher_p < 0.05
      ? base + "La diferencia es estadísticamente significativa."
      : base + "Es una señal que vigilar, no una conclusión. Con solo " + A.women_n + " mujeres desarrolladoras en la muestra, la diferencia todavía no es estadísticamente concluyente.";
  }

  // AI-focused roles: compare women's share of the roles to their share of respondents
  // (a raw head count would mostly reflect that the sample has more men).
  function aiRoles(roles, participation) {
    var w = Math.round(100 * roles.women / (roles.men + roles.women));
    return "Las mujeres ocupan " + w + "% de estos puestos (" + roles.women + " contra " + roles.men + " hombres), por debajo de su " + participation + "% de participación en la encuesta.";
  }

  return { word: word, cap: cap, oneIn: oneIn, times: times, residual: residual, certs: certs, aiGender: aiGender, aiRoles: aiRoles };
})();
