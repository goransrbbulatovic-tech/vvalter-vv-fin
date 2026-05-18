#ifndef KDMDIALOG_H
#define KDMDIALOG_H

#include <QDialog>
#include <QLabel>
#include <QPushButton>
#include <QLineEdit>
#include <QTextEdit>
#include <QProgressBar>
#include <QDate>
#include "lang.h"

struct KdmInfo {
    QString nazivFilma;
    QString projektor;
    QDate   vrijediOd;
    QDate   vrijediDo;
    bool    validan = false;
    QString greska;
};

class KdmDialog : public QDialog {
    Q_OBJECT
public:
    explicit KdmDialog(QWidget *parent = nullptr);
    KdmInfo getResult() const { return m_info; }
    bool hasResult() const { return m_info.validan; }

private slots:
    void otvoriKDM();

private:
    void prikaziRezultat(const KdmInfo &info);
    KdmInfo parsirajKDM(const QString &xml);
    QDate parsirajDatum(const QString &s);

    QPushButton *btnOtvori;
    QPushButton *btnDodajUListu;
    QPushButton *btnZatvori;

    QLabel      *lblStatus;
    QLabel      *lblNaziv;
    QLabel      *lblProjektor;
    QLabel      *lblOd;
    QLabel      *lblDo;
    QLabel      *lblTrajanje;
    QLabel      *lblPreostalo;
    QProgressBar *pbTimeline;

    QWidget     *wResult;
    KdmInfo      m_info;
};

#endif
