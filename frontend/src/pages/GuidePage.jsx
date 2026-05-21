import DataTable from '../components/DataTable';
import { useLanguage } from '../context/LanguageContext';

const guideRows = {
  ru: [
    {
      id: 'cold_water',
      resource: 'Холодная вода',
      basis: 'Показания счётчика, м³',
      formula: 'Расход за месяц × тариф',
      note: 'В демонстрационных данных расход увеличивается при большем количестве проживающих.',
    },
    {
      id: 'hot_water',
      resource: 'Горячая вода',
      basis: 'Показания счётчика, м³',
      formula: 'Расход за месяц × тариф',
      note: 'Если горячая вода отключена на профилактику, показания за этот период не начисляются вручную.',
    },
    {
      id: 'electricity',
      resource: 'Электроэнергия',
      basis: 'Показания счётчика, кВт·ч',
      formula: 'Расход за месяц × тариф',
      note: 'В демо-модели расход зависит от количества проживающих.',
    },
    {
      id: 'gas',
      resource: 'Газ',
      basis: 'Показания счётчика, м³',
      formula: 'Расход за месяц × тариф',
      note: 'В демо-модели бытовой расход зависит от количества проживающих.',
    },
    {
      id: 'heating',
      resource: 'Отопление',
      basis: 'Отопительный период и площадь квартиры',
      formula: 'Гкал × тариф; вне отопительного периода начисление равно 0',
      note: 'В демо-модели октябрь–март считаются отопительными месяцами, апрель–сентябрь — без начисления.',
    },
  ],
  ky: [
    {
      id: 'cold_water',
      resource: 'Муздак суу',
      basis: 'Счётчик көрсөткүчү, м³',
      formula: 'Айлык сарптоо × тариф',
      note: 'Демо-маалыматтарда сарптоо жашоочулардын саны көбөйгөн сайын өсөт.',
    },
    {
      id: 'hot_water',
      resource: 'Ысык суу',
      basis: 'Счётчик көрсөткүчү, м³',
      formula: 'Айлык сарптоо × тариф',
      note: 'Ысык суу профилактикага өчүрүлсө, ошол мезгил үчүн кол менен эсептөө жүргүзүлбөйт.',
    },
    {
      id: 'electricity',
      resource: 'Электр энергиясы',
      basis: 'Счётчик көрсөткүчү, кВт·ч',
      formula: 'Айлык сарптоо × тариф',
      note: 'Демо-модельде сарптоо жашоочулардын санына жараша болот.',
    },
    {
      id: 'gas',
      resource: 'Газ',
      basis: 'Счётчик көрсөткүчү, м³',
      formula: 'Айлык сарптоо × тариф',
      note: 'Демо-модельде тиричилик сарптоосу жашоочулардын санына жараша болот.',
    },
    {
      id: 'heating',
      resource: 'Жылытуу',
      basis: 'Жылытуу мезгили жана батирдин аянты',
      formula: 'Гкал × тариф; жылытуу мезгилинен тышкары эсептөө 0',
      note: 'Демо-модельде октябрь–март жылытуу айлары, апрель–сентябрь эсептөөсүз мезгил катары алынган.',
    },
  ],
};

export default function GuidePage() {
  const { language, t } = useLanguage();
  const rows = guideRows[language] || guideRows.ru;

  return (
    <div className="stack">
      <section className="panel">
        <div className="panel__header">
          <h2>{t('guideTitle')}</h2>
          <p className="muted">{t('guideSubtitle')}</p>
        </div>

      </section>

      <section className="panel">
        <DataTable
          columns={[
            { key: 'resource', title: t('resource') },
            { key: 'basis', title: t('billingBasis') },
            { key: 'formula', title: t('formula') },
            { key: 'note', title: t('calculationNote') },
          ]}
          rows={rows}
          emptyText={t('noData')}
        />
      </section>
    </div>
  );
}
