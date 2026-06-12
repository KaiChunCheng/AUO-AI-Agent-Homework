export const getConverterTool = {
  type: "function",
  function: {
    name: "convert_unit",
    description: "進行單位換算",
    parameters: {
      type: "object",
      properties: {
        value: {
          type: "number",description: "數字，如 25",
        },
        from_unit: {
          type: "string",description: "字串，原始單位",
        },
        to_unit: {
          type: "string",description: "字串，目標單位",
        },
      },
      required: ["value", "from_unit", "to_unit"],
    },
  },
};

function normalizeUnit(unit) {
  const normalized = String(unit).trim().toLowerCase();

  const unitMap = {
    c: "c",
    "°c": "c",
    celsius: "c",
    攝氏: "c",
    f: "f",
    "°f": "f",
    fahrenheit: "f",
    華氏: "f",
    km: "km",
    kilometer: "km",
    kilometers: "km",
    公里: "km",
    mile: "mile",
    miles: "mile",
    mi: "mile",
    英里: "mile",
    kg: "kg",
    kilogram: "kg",
    kilograms: "kg",
    公斤: "kg",
    lb: "lb",
    lbs: "lb",
    pound: "lb",
    pounds: "lb",
    磅: "lb",
  };

  return unitMap[normalized] ?? normalized;
}

export async function convertUnit({ value, from_unit, to_unit }) {
  const numericValue = Number(value);
  if (Number.isNaN(numericValue)) {
    return {
      error: true,
      message: "value非數字",
    };
  }

  const from = normalizeUnit(from_unit);
  const to = normalizeUnit(to_unit);

  let converted;

  if (from === "c" && to === "f") {
    converted = (numericValue * 9) / 5 + 32;
  } else if (from === "f" && to === "c") {
    converted = ((numericValue - 32) * 5) / 9;
  } else if (from === "km" && to === "mile") {
    converted = numericValue * 0.621371;
  } else if (from === "mile" && to === "km") {
    converted = numericValue / 0.621371;
  } else if (from === "kg" && to === "lb") {
    converted = numericValue * 2.20462;
  } else if (from === "lb" && to === "kg") {
    converted = numericValue / 2.20462;
  } else {
    return {
      error: true, message: `不支援單位換算：${from_unit} -> ${to_unit}`,
    };
  }

  return {
    value: numericValue, from_unit: from, to_unit: to, converted_value: Number(converted.toFixed(6)),
  };
}
