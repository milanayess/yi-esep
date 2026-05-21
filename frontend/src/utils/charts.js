const RESOURCE_GROUPS = [
  {
    key: 'cold_water',
    label: 'Холодная вода',
    codes: ['cold_water'],
    unit: 'м³',
  },
  {
    key: 'hot_water',
    label: 'Горячая вода',
    codes: ['hot_water'],
    unit: 'м³',
  },
  {
    key: 'electricity',
    label: 'Электроэнергия',
    codes: ['electricity'],
    unit: 'кВт·ч',
  },
  {
    key: 'gas',
    label: 'Газ',
    codes: ['gas'],
    unit: 'м³',
  },
  {
    key: 'heating',
    label: 'Отопление',
    codes: ['heating'],
    unit: 'Гкал',
  },
];

export function getResourceGroups() {
  return RESOURCE_GROUPS;
}

export function buildResidentGroupedResources(resources = []) {
  return RESOURCE_GROUPS.map((group) => {
    const matched = resources.filter((resource) => group.codes.includes(resource.code));
    const consumption = matched.reduce((sum, resource) => sum + (Number(resource.consumption) || 0), 0);
    const amount = matched.reduce((sum, resource) => sum + (Number(resource.monthly_cost) || 0), 0);

    return {
      key: group.key,
      label: group.label,
      unit: group.unit,
      value: consumption,
      amount,
    };
  });
}

export function buildResidentTrendPoints(resources = []) {
  return RESOURCE_GROUPS.map((group) => {
    const dailyMap = new Map();

    resources
      .filter((resource) => group.codes.includes(resource.code))
      .forEach((resource) => {
        (resource.daily || []).forEach((item) => {
          const current = dailyMap.get(item.date) || 0;
          dailyMap.set(item.date, current + (Number(item.volume) || 0));
        });
      });

    return {
      key: group.key,
      label: group.label,
      unit: group.unit,
      points: Array.from(dailyMap.entries())
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([date, value]) => ({
          label: date.slice(-2),
          value,
        })),
    };
  });
}
