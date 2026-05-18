#include "settingsdialog.h"
#include <QVBoxLayout>
#include <QHBoxLayout>
#include <QGroupBox>
#include <QFrame>
#include <QProcess>
#include <QCoreApplication>
#include <QMessageBox>

SettingsDialog::SettingsDialog(QWidget *parent) : QDialog(parent) {
    setWindowTitle(TR("Podešavanja", "Settings"));
    setFixedSize(460, 400);
    setModal(true);

    QVBoxLayout *main = new QVBoxLayout(this);
    main->setSpacing(14);
    main->setContentsMargins(24, 20, 24, 18);

    QLabel *lblTitle = new QLabel(TR("⚙  Podešavanja programa", "⚙  Program Settings"));
    lblTitle->setStyleSheet("font-size:16px; font-weight:800; color:#60a5fa;");
    main->addWidget(lblTitle);

    QFrame *sep = new QFrame();
    sep->setFrameShape(QFrame::HLine);
    sep->setStyleSheet("background:#2563eb; border:none; max-height:2px;");
    main->addWidget(sep);

    // ── Jezik — primijeni odmah ──────────────────────────────────
    QGroupBox *grpLang = new QGroupBox(TR("Jezik / Language", "Language / Jezik"));
    QVBoxLayout *lgL = new QVBoxLayout(grpLang);
    cbLang = new QComboBox();
    cbLang->addItem("🇧🇦  Srpski");
    cbLang->addItem("🇬🇧  English");
    cbLang->setCurrentIndex(Lang::instance().isEN() ? 1 : 0);
    cbLang->setMinimumHeight(36);
    QLabel *lLi = new QLabel(TR(
        "✔  Jezik se primijeni odmah — bez restarta.",
        "✔  Language applies immediately — no restart needed."));
    lLi->setStyleSheet("color:#22c55e; font-size:11px;");
    lgL->addWidget(cbLang);
    lgL->addWidget(lLi);
    main->addWidget(grpLang);

    // ── Tema — zahtijeva restart ─────────────────────────────────
    QGroupBox *grpTheme = new QGroupBox(TR("Izgled / Tema", "Appearance / Theme"));
    QVBoxLayout *thL = new QVBoxLayout(grpTheme);
    cbTheme = new QComboBox();
    cbTheme->addItem("🌑  " + TR("Tamna", "Dark"));
    cbTheme->addItem("☀️  " + TR("Svijetla", "Light"));
    cbTheme->addItem("🎬  Cinema");
    cbTheme->addItem("🔷  Blue Steel");
    cbTheme->setCurrentIndex((int)Theme::instance().current());
    cbTheme->setMinimumHeight(36);
    QLabel *lTi = new QLabel(TR(
        "⚠  Promjena teme zahtijeva restart programa.\n"
        "   Program će se automatski restartovati.",
        "⚠  Theme change requires a program restart.\n"
        "   The program will restart automatically."));
    lTi->setStyleSheet("color:#f59e0b; font-size:11px;");
    lTi->setWordWrap(true);
    thL->addWidget(cbTheme);
    thL->addWidget(lTi);
    main->addWidget(grpTheme);

    main->addStretch();

    QFrame *sep2 = new QFrame();
    sep2->setFrameShape(QFrame::HLine);
    sep2->setStyleSheet("background:#1e2535; border:none; max-height:1px;");
    main->addWidget(sep2);

    QHBoxLayout *btnL = new QHBoxLayout();
    btnClose = new QPushButton(TR("Zatvori", "Close"));
    btnApply = new QPushButton(TR("✔  Primijeni", "✔  Apply"));
    btnApply->setObjectName("btnDodaj");
    btnApply->setMinimumWidth(130);
    btnApply->setMinimumHeight(38);
    btnL->addWidget(btnClose);
    btnL->addStretch();
    btnL->addWidget(btnApply);
    main->addLayout(btnL);

    connect(btnApply, &QPushButton::clicked, this, &SettingsDialog::onApply);
    connect(btnClose, &QPushButton::clicked, this, &QDialog::reject);
}

void SettingsDialog::onApply() {
    Lang::Language   newLang  = cbLang->currentIndex() == 1 ? Lang::EN : Lang::SR;
    Theme::ThemeType newTheme = (Theme::ThemeType)cbTheme->currentIndex();

    bool langChanged  = (newLang  != Lang::instance().language());
    bool themeChanged = (newTheme != Theme::instance().current());

    // 1. Uvijek sačuvaj u QSettings
    {
        QSettings s("KCBar", "Valter");
        s.setValue("UI/Language", newLang == Lang::EN ? "en" : "sr");
        s.setValue("UI/Theme",    (int)newTheme);
        s.sync();
    }

    // 2. Jezik — primijeni odmah (samo tekst, nema stylesheet)
    if (langChanged) {
        Lang::instance().setLanguage(newLang);
    }

    // 3. Tema — sačuvana je u settings, restart će je primijeniti
    if (themeChanged) {
        Theme::instance().m_theme = newTheme; // interno ažuriraj

        // Zatvori dijalog, javi mainWindowu da restartuje
        accept();

        // Restart aplikacije
        QString exe = QCoreApplication::applicationFilePath();
        QStringList args = QCoreApplication::arguments();
        args.removeFirst(); // ukloni naziv exe
        QProcess::startDetached(exe, args);
        QCoreApplication::quit();
        return;
    }

    // Ako je samo jezik promijenjen — prihvati bez restarta
    accept();
}
