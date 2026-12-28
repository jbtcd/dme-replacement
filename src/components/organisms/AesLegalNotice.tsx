import { ShieldCheck } from 'lucide-react';
import { Card } from '@/components/atoms/Card';

export interface AesLegalNoticeProps {
  readonly variant?: 'screen' | 'print';
  readonly headingPrefix?: string;
}

export function AesLegalNotice({
  variant = 'screen',
  headingPrefix,
}: AesLegalNoticeProps) {
  const title = headingPrefix
    ? `${headingPrefix} Rechtliche und fachliche Gründe für die Umstellung auf AES+`
    : 'Rechtliche und fachliche Gründe für die Umstellung auf AES+';

  if (variant === 'print') {
    return (
      <section className="print-avoid-break rounded-md border border-slate-200 border-l-[3px] border-l-slate-800 bg-slate-50/70 px-4 py-3">
        <h2 className="text-xs font-bold tracking-wide text-slate-900 uppercase">
          {title}
        </h2>
        <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-700">
          Die Umstellung der digitalen Alarmierung (POCSAG) auf die moderne{' '}
          <strong className="font-semibold text-slate-900">
            AES+-Verschlüsselung (AES-256)
          </strong>{' '}
          ist keine freiwillige Komfortmaßnahme, sondern ergibt sich aus
          verbindlichen datenschutz- und sicherheitsrechtlichen Anforderungen in
          Deutschland:
        </p>

        <ul className="mt-2 space-y-1.5 text-[10.5px] leading-relaxed text-slate-700">
          <li>
            <strong className="font-semibold text-slate-900">
              Datenschutz (DSGVO &amp; Landesdatenschutzgesetze):
            </strong>{' '}
            Bei der Alarmierung werden regelmäßig personenbezogene Daten wie
            Einsatzadressen, Namen sowie im Hilfeleistungs- und
            Rettungsdiensteinsatz besonders geschützte Gesundheitsdaten nach{' '}
            <strong className="font-semibold text-slate-900">
              Art. 9 DSGVO
            </strong>{' '}
            übertragen. Nach{' '}
            <strong className="font-semibold text-slate-900">
              Art. 5 Abs. 1 lit. f
            </strong>{' '}
            und{' '}
            <strong className="font-semibold text-slate-900">
              Art. 32 DSGVO
            </strong>{' '}
            sind technische Schutzmaßnahmen nach dem Stand der Technik –
            insbesondere eine sichere Verschlüsselung – zwingend erforderlich.
          </li>
          <li>
            <strong className="font-semibold text-slate-900">
              Abhörschutz &amp; BSI-/BOS-Sicherheitsvorgaben:
            </strong>{' '}
            Unverschlüsselte oder veraltet verschlüsselte POCSAG-Meldungen (z.
            B. Klartext oder ältere 128-Bit-Verfahren wie DiCal-IDEA) lassen
            sich mit einfachen Mitteln (Funkscanner/SDR) mitlesen und
            entsprechen nicht mehr den aktuellen kryptografischen Empfehlungen
            des{' '}
            <strong className="font-semibold text-slate-900">
              BSI (TR-02102)
            </strong>{' '}
            sowie den Sicherheitsanforderungen im BOS-Funk.
          </li>
          <li>
            <strong className="font-semibold text-slate-900">
              Technische Notwendigkeit &amp; Wirtschaftlichkeit:
            </strong>{' '}
            Ältere Gerätegenerationen (z. B. BOSS 900–925) unterstützen AES+
            hardwarebedingt nicht mehr und müssen ersetzt werden. Neuere
            verschlüsselte Bestandsgeräte (z. B. s.QUAD-Serie, BOSS 915 V / 935
            V) können hingegen wirtschaftlich per Lizenz- und Firmware-Upgrade
            auf AES+ umgestellt werden.
          </li>
        </ul>
      </section>
    );
  }

  return (
    <Card noPrint className="p-4 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
          <ShieldCheck className="h-4 w-4" />
        </div>
        <div className="min-w-0 space-y-2">
          <h3 className="text-sm font-semibold text-slate-950">{title}</h3>
          <p className="text-xs leading-relaxed text-slate-600">
            Die Umstellung der digitalen Alarmierung (POCSAG) auf die moderne{' '}
            <strong className="font-semibold text-slate-900">
              AES+-Verschlüsselung (AES-256)
            </strong>{' '}
            ergibt sich aus verbindlichen datenschutz- und
            sicherheitsrechtlichen Anforderungen in Deutschland:
          </p>

          <ul className="space-y-1.5 text-xs leading-relaxed text-slate-600">
            <li>
              <strong className="font-semibold text-slate-900">
                Datenschutz (DSGVO &amp; Landesdatenschutzgesetze):
              </strong>{' '}
              Alarmierungstexte enthalten regelmäßig personenbezogene Daten
              (Adressen, Namen) sowie besonders geschützte Gesundheitsdaten nach{' '}
              <strong className="font-semibold text-slate-900">
                Art. 9 DSGVO
              </strong>
              . Nach{' '}
              <strong className="font-semibold text-slate-900">
                Art. 5 Abs. 1 lit. f
              </strong>{' '}
              und{' '}
              <strong className="font-semibold text-slate-900">
                Art. 32 DSGVO
              </strong>{' '}
              ist eine Verschlüsselung nach aktuellem Stand der Technik
              verpflichtend.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">
                Abhörschutz &amp; BSI-/BOS-Sicherheitsvorgaben:
              </strong>{' '}
              Unverschlüsselte oder veraltet verschlüsselte POCSAG-Meldungen (z.
              B. Klartext oder 128-Bit DiCal-IDEA) lassen sich mit einfachen
              Mitteln (Scanner/SDR) mitlesen und entsprechen nicht mehr den
              Empfehlungen des{' '}
              <strong className="font-semibold text-slate-900">
                BSI (TR-02102)
              </strong>{' '}
              sowie den Sicherheitsanforderungen im BOS-Funk.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">
                Technische Notwendigkeit &amp; Wirtschaftlichkeit:
              </strong>{' '}
              Ältere Gerätegenerationen (z. B. BOSS 900–925) unterstützen AES+
              hardwarebedingt nicht mehr und müssen ersetzt werden; neuere
              verschlüsselte Bestandsgeräte (z. B. s.QUAD-Serie, BOSS 915 V /
              935 V) können wirtschaftlich per Lizenz- und Firmware-Upgrade
              umgestellt werden.
            </li>
          </ul>
        </div>
      </div>
    </Card>
  );
}
