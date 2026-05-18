#include "kdmdialog.h"
#include <QVBoxLayout>
#include <QHBoxLayout>
#include <QGroupBox>
#include <QFileDialog>
#include <QFile>
#include <QTextStream>
#include <QStandardPaths>
#include <QRegularExpression>
#include <QFrame>

KdmDialog::KdmDialog(QWidget *parent) : QDialog(parent) {
    setWindowTitle(TR("KDM Validator — Valter", "KDM Validator — Valter"));
    setMinimumWidth(560);
    setModal(true);

    QVBoxLayout *main = new QVBoxLayout(this);
    main->setSpacing(14);
    main->setContentsMargins(22, 18, 22, 16);

    // Naslov
    QLabel *lbl = new QLabel(TR("🔑  KDM Validator", "🔑  KDM Validator"));
    lbl->setStyleSheet("font-size:16px; font-weight:800; color:#60a5fa;");
    main->addWidget(lbl);

    QLabel *sub = new QLabel(TR(
        "Učitajte KDM XML fajl da provjerite ključ, projektor i period važenja.",
        "Load a KDM XML file to check the key, projector and validity period."));
    sub->setStyleSheet("color:#4a5e85; font-size:12px;");
    sub->setWordWrap(true);
    main->addWidget(sub);

    QFrame *sep = new QFrame();
    sep->setFrameShape(QFrame::HLine);
    sep->setStyleSheet("background:#2563eb; border:none; max-height:2px;");
    main->addWidget(sep);

    // Dugme za otvaranje
    QHBoxLayout *btnTop = new QHBoxLayout();
    btnOtvori = new QPushButton(TR("📂  Otvori KDM fajl (.xml / .kdm)", "📂  Open KDM file (.xml / .kdm)"));
    btnOtvori->setObjectName("btnDodaj");
    btnOtvori->setMinimumHeight(40);
    btnTop->addWidget(btnOtvori);
    btnTop->addStretch();
    main->addLayout(btnTop);

    // Status
    lblStatus = new QLabel();
    lblStatus->setWordWrap(true);
    lblStatus->setStyleSheet("font-size:13px; font-weight:700; padding:10px 14px; "
                              "border-radius:7px; background:#1a2030; border:1px solid #2d3a55;");
    lblStatus->setAlignment(Qt::AlignCenter);
    lblStatus->setText(TR("Nije učitan nijedan KDM fajl.\nKliknite dugme iznad da odaberete fajl.",
                           "No KDM file loaded.\nClick the button above to select a file."));
    lblStatus->setMinimumHeight(60);
    main->addWidget(lblStatus);

    // Rezultat panel
    wResult = new QWidget();
    wResult->setVisible(false);
    QVBoxLayout *rL = new QVBoxLayout(wResult);
    rL->setSpacing(10);
    rL->setContentsMargins(0,0,0,0);

    auto makeRow = [&](const QString &labelText, QLabel *&valLabel, const QString &valStyle="") {
        QHBoxLayout *row = new QHBoxLayout();
        QLabel *lbL = new QLabel(labelText);
        lbL->setStyleSheet("color:#4a5e85; font-size:11px; font-weight:700; "
                           "text-transform:uppercase; min-width:130px;");
        valLabel = new QLabel("—");
        valLabel->setStyleSheet("font-size:13px; font-weight:600; color:#c8d4f0;" + valStyle);
        valLabel->setWordWrap(true);
        row->addWidget(lbL);
        row->addWidget(valLabel, 1);
        rL->addLayout(row);
    };

    QGroupBox *grp = new QGroupBox(TR("Informacije iz KDM fajla", "Information from KDM file"));
    QVBoxLayout *grpL = new QVBoxLayout(grp);
    grpL->setSpacing(8);

    QWidget *rows = new QWidget();
    QVBoxLayout *rowsL = new QVBoxLayout(rows);
    rowsL->setSpacing(8);
    rowsL->setContentsMargins(0,0,0,0);

    auto makeInfoRow = [&](const QString &lText, QLabel *&v, const QString &st="") {
        QHBoxLayout *r = new QHBoxLayout();
        QLabel *ll = new QLabel(lText);
        ll->setStyleSheet("color:#4a5e85;font-size:11px;font-weight:700;min-width:140px;");
        v = new QLabel("—");
        v->setStyleSheet("font-size:13px;font-weight:600;color:#c8d4f0;" + st);
        v->setWordWrap(true);
        r->addWidget(ll);
        r->addWidget(v, 1);
        rowsL->addLayout(r);
    };

    makeInfoRow(TR("Naziv filma:","Film title:"),         lblNaziv);
    makeInfoRow(TR("Projektor:","Projector:"),             lblProjektor);
    makeInfoRow(TR("Vrijedi od:","Valid from:"),           lblOd,  "color:#60a5fa; font-family:monospace;");
    makeInfoRow(TR("Vrijedi do:","Valid to:"),             lblDo,  "color:#60a5fa; font-family:monospace;");
    makeInfoRow(TR("Trajanje ključa:","Key duration:"),    lblTrajanje);
    makeInfoRow(TR("Preostalo:","Remaining:"),             lblPreostalo);

    grpL->addWidget(rows);

    // Timeline
    QLabel *lTimeline = new QLabel(TR("Period važenja:", "Validity period:"));
    lTimeline->setStyleSheet("color:#4a5e85;font-size:11px;font-weight:700;margin-top:6px;");
    grpL->addWidget(lTimeline);
    pbTimeline = new QProgressBar();
    pbTimeline->setRange(0, 100);
    pbTimeline->setValue(0);
    pbTimeline->setTextVisible(false);
    pbTimeline->setMinimumHeight(12);
    pbTimeline->setStyleSheet(
        "QProgressBar { background:#141820; border:1px solid #2d3a55; border-radius:6px; }"
        "QProgressBar::chunk { border-radius:6px; background: qlineargradient("
        "x1:0,y1:0,x2:1,y2:0, stop:0 #2563eb, stop:1 #22c55e); }");
    grpL->addWidget(pbTimeline);

    rL->addWidget(grp);
    main->addWidget(wResult);

    main->addStretch();

    // Dugmad
    QFrame *sep2 = new QFrame();
    sep2->setFrameShape(QFrame::HLine);
    sep2->setStyleSheet("background:#1e2535; border:none; max-height:1px;");
    main->addWidget(sep2);

    QHBoxLayout *btnBot = new QHBoxLayout();
    btnZatvori    = new QPushButton(TR("Zatvori", "Close"));
    btnDodajUListu = new QPushButton(TR("＋  Dodaj u listu filmova", "＋  Add to film list"));
    btnDodajUListu->setObjectName("btnDodaj");
    btnDodajUListu->setEnabled(false);
    btnBot->addWidget(btnZatvori);
    btnBot->addStretch();
    btnBot->addWidget(btnDodajUListu);
    main->addLayout(btnBot);

    connect(btnOtvori,      &QPushButton::clicked, this, &KdmDialog::otvoriKDM);
    connect(btnZatvori,     &QPushButton::clicked, this, &QDialog::reject);
    connect(btnDodajUListu, &QPushButton::clicked, this, &QDialog::accept);
}

void KdmDialog::otvoriKDM() {
    QString path = QFileDialog::getOpenFileName(this,
        TR("Otvori KDM fajl", "Open KDM file"),
        QStandardPaths::writableLocation(QStandardPaths::DesktopLocation),
        TR("KDM fajlovi (*.xml *.kdm);;Svi fajlovi (*.*)",
           "KDM files (*.xml *.kdm);;All files (*.*)"));
    if (path.isEmpty()) return;

    QFile f(path);
    if (!f.open(QIODevice::ReadOnly | QIODevice::Text)) {
        lblStatus->setText(TR("❌  Greška: Ne mogu otvoriti fajl.", "❌  Error: Cannot open file."));
        lblStatus->setStyleSheet("font-size:13px;font-weight:700;padding:10px 14px;"
                                  "border-radius:7px;background:#280808;border:1px solid #7f1d1d;color:#fca5a5;");
        return;
    }
    QString xml = QTextStream(&f).readAll();
    f.close();

    m_info = parsirajKDM(xml);
    prikaziRezultat(m_info);
}

QDate KdmDialog::parsirajDatum(const QString &s) {
    if (s.isEmpty()) return QDate();
    // ISO format: 2024-01-15T00:00:00+00:00 ili 2024-01-15
    QString clean = s.trimmed();
    if (clean.length() >= 10) {
        QString datePart = clean.left(10); // yyyy-MM-dd
        return QDate::fromString(datePart, "yyyy-MM-dd");
    }
    return QDate();
}

KdmInfo KdmDialog::parsirajKDM(const QString &xml) {
    KdmInfo info;
    auto extract = [&](const QString &tag) -> QString {
        QRegularExpression rx(QString("<%1[^>]*>([^<]+)<").arg(tag));
        auto m = rx.match(xml);
        return m.hasMatch() ? m.captured(1).trimmed() : QString();
    };
    auto extractNS = [&](const QString &localName) -> QString {
        QRegularExpression rx(QString("<[a-zA-Z0-9_]*:?%1[^>]*>([^<]+)<").arg(localName));
        auto m = rx.match(xml);
        return m.hasMatch() ? m.captured(1).trimmed() : QString();
    };

    // Naziv filma
    info.nazivFilma = extractNS("ContentTitleText");
    if (info.nazivFilma.isEmpty()) info.nazivFilma = extractNS("AnnotationText");
    if (info.nazivFilma.isEmpty()) info.nazivFilma = extract("ContentTitleText");

    // Datum od
    QString odStr = extractNS("ContentKeysNotValidBefore");
    if (odStr.isEmpty()) odStr = extractNS("NotValidBefore");
    if (odStr.isEmpty()) odStr = extract("ContentKeysNotValidBefore");
    info.vrijediOd = parsirajDatum(odStr);

    // Datum do
    QString doStr = extractNS("ContentKeysNotValidAfter");
    if (doStr.isEmpty()) doStr = extractNS("NotValidAfter");
    if (doStr.isEmpty()) doStr = extract("ContentKeysNotValidAfter");
    info.vrijediDo = parsirajDatum(doStr);

    // Projektor — iz X509IssuerName (CN= dio) ili DeviceListDescription
    QRegularExpression rxIssuer(R"(<[^>]*X509IssuerName[^>]*>\s*([^<]+)<)");
    auto mIssuer = rxIssuer.match(xml);
    if (mIssuer.hasMatch()) {
        QString full = mIssuer.captured(1).trimmed();
        QRegularExpression rxCN(R"(CN=([^,]+))");
        auto mCN = rxCN.match(full);
        info.projektor = mCN.hasMatch() ? mCN.captured(1).trimmed() : full;
    }
    QString devDesc = extractNS("DeviceListDescription");
    if (!devDesc.isEmpty()) info.projektor = devDesc;
    if (info.projektor.isEmpty()) info.projektor = extractNS("SubjectName");

    info.validan = info.vrijediOd.isValid() && info.vrijediDo.isValid();
    if (!info.validan && !info.nazivFilma.isEmpty())
        info.validan = true; // bar nešto parsirali

    return info;
}

void KdmDialog::prikaziRezultat(const KdmInfo &info) {
    if (!info.validan && info.nazivFilma.isEmpty()) {
        lblStatus->setText(TR("❌  Nije pronađen validan KDM sadržaj u fajlu.\n"
                               "Provjerite da li je fajl ispravan KDM XML.",
                               "❌  No valid KDM content found in file.\n"
                               "Check if the file is a valid KDM XML."));
        lblStatus->setStyleSheet("font-size:13px;font-weight:700;padding:10px 14px;"
                                  "border-radius:7px;background:#280808;border:1px solid #7f1d1d;color:#fca5a5;");
        wResult->setVisible(false);
        return;
    }

    // Popuni polja
    lblNaziv->setText(info.nazivFilma.isEmpty() ? TR("Nije pronađeno","Not found") : info.nazivFilma);
    lblProjektor->setText(info.projektor.isEmpty() ? TR("Nije pronađeno","Not found") : info.projektor);
    lblOd->setText(info.vrijediOd.isValid() ? info.vrijediOd.toString("dd.MM.yyyy") : "—");
    lblDo->setText(info.vrijediDo.isValid() ? info.vrijediDo.toString("dd.MM.yyyy") : "—");

    int ukupno = 0, preostalo = 0;
    if (info.vrijediOd.isValid() && info.vrijediDo.isValid()) {
        ukupno    = info.vrijediOd.daysTo(info.vrijediDo);
        preostalo = QDate::currentDate().daysTo(info.vrijediDo);
        lblTrajanje->setText(QString("%1 %2").arg(ukupno).arg(TR("dana","days")));
    } else {
        lblTrajanje->setText("—");
    }

    // Status i preostalo
    QString statusStyle, statusTxt;
    if (!info.vrijediDo.isValid()) {
        lblPreostalo->setText("—");
        lblPreostalo->setStyleSheet("font-size:13px;font-weight:600;color:#c8d4f0;");
        statusTxt = TR("✔  KDM učitan. Datum isteka nije pronađen.",
                       "✔  KDM loaded. Expiry date not found.");
        statusStyle = "background:#1a2030;border:1px solid #2d3a55;color:#c8d4f0;";
    } else if (preostalo < 0) {
        lblPreostalo->setText(TR(QString("ISTEKAO (prije %1 dana)").arg(-preostalo),
                                  QString("EXPIRED (%1 days ago)").arg(-preostalo)));
        lblPreostalo->setStyleSheet("font-size:13px;font-weight:700;color:#ef4444;");
        statusTxt = TR(QString("❌  KLJUČ JE ISTEKAO — istekao je prije %1 dana!").arg(-preostalo),
                       QString("❌  KEY EXPIRED — expired %1 days ago!").arg(-preostalo));
        statusStyle = "background:#280808;border:1px solid #7f1d1d;color:#fca5a5;";
    } else if (preostalo == 0) {
        lblPreostalo->setText(TR("ISTIČE DANAS!", "EXPIRES TODAY!"));
        lblPreostalo->setStyleSheet("font-size:13px;font-weight:700;color:#ef4444;");
        statusTxt = TR("🚨  KLJUČ ISTIČE DANAS!", "🚨  KEY EXPIRES TODAY!");
        statusStyle = "background:#280808;border:1px solid #ef4444;color:#fca5a5;";
    } else if (preostalo == 1) {
        lblPreostalo->setText(TR("ISTIČE SUTRA!", "EXPIRES TOMORROW!"));
        lblPreostalo->setStyleSheet("font-size:13px;font-weight:700;color:#f97316;");
        statusTxt = TR("⚠️  KLJUČ ISTIČE SUTRA!", "⚠️  KEY EXPIRES TOMORROW!");
        statusStyle = "background:#2a1204;border:1px solid #f97316;color:#fdba74;";
    } else if (preostalo <= 2) {
        lblPreostalo->setText(QString("%1 %2").arg(preostalo).arg(TR("dana","days")));
        lblPreostalo->setStyleSheet("font-size:13px;font-weight:700;color:#f59e0b;");
        statusTxt = TR(QString("⚠️  UPOZORENJE — ključ ističe za %1 dan(a)!").arg(preostalo),
                       QString("⚠️  WARNING — key expires in %1 day(s)!").arg(preostalo));
        statusStyle = "background:#261e06;border:1px solid #d97706;color:#fde68a;";
    } else if (preostalo <= 7) {
        lblPreostalo->setText(QString("%1 %2").arg(preostalo).arg(TR("dana","days")));
        lblPreostalo->setStyleSheet("font-size:13px;font-weight:700;color:#f59e0b;");
        statusTxt = TR(QString("ℹ️  Ključ ističe za %1 dana.").arg(preostalo),
                       QString("ℹ️  Key expires in %1 days.").arg(preostalo));
        statusStyle = "background:#1c1a06;border:1px solid #9a7806;color:#fef3c7;";
    } else {
        lblPreostalo->setText(QString("%1 %2").arg(preostalo).arg(TR("dana","days")));
        lblPreostalo->setStyleSheet("font-size:13px;font-weight:600;color:#22c55e;");
        statusTxt = TR(QString("✔  Ključ je validan — ističe za %1 dana.").arg(preostalo),
                       QString("✔  Key is valid — expires in %1 days.").arg(preostalo));
        statusStyle = "background:#0a1a0a;border:1px solid #166534;color:#86efac;";
    }

    lblStatus->setText(statusTxt);
    lblStatus->setStyleSheet(QString("font-size:13px;font-weight:700;padding:10px 14px;"
                                      "border-radius:7px;%1").arg(statusStyle));

    // Timeline
    if (ukupno > 0) {
        int elapsed = info.vrijediOd.daysTo(QDate::currentDate());
        int pct = qBound(0, (int)(elapsed * 100 / ukupno), 100);
        pbTimeline->setValue(pct);
        // Crvena ako istekao ili malo preostalo
        if (preostalo < 0)
            pbTimeline->setStyleSheet("QProgressBar{background:#141820;border:1px solid #2d3a55;border-radius:6px;}"
                                       "QProgressBar::chunk{border-radius:6px;background:#ef4444;}");
        else if (preostalo <= 2)
            pbTimeline->setStyleSheet("QProgressBar{background:#141820;border:1px solid #2d3a55;border-radius:6px;}"
                                       "QProgressBar::chunk{border-radius:6px;background:#f59e0b;}");
        else
            pbTimeline->setStyleSheet("QProgressBar{background:#141820;border:1px solid #2d3a55;border-radius:6px;}"
                                       "QProgressBar::chunk{border-radius:6px;background:qlineargradient("
                                       "x1:0,y1:0,x2:1,y2:0,stop:0 #2563eb,stop:1 #22c55e);}");
    }

    wResult->setVisible(true);
    btnDodajUListu->setEnabled(true);
    adjustSize();
}
