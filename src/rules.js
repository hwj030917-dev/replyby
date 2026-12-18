/* ReplyBy — the rule book.
 *
 * Every notice type, the legal clock(s) it starts, the consequence of letting the
 * clock run out, the options a person has, and the articles quoted in the app.
 * Statutes are quoted as in force in December 2026 (dates noted per article).
 * This is general information, not legal advice.
 */
(function () {
  var R = (window.ReplyBy = window.ReplyBy || {});
  var T = R.time;

  function B(ko, en) { return { ko: ko, en: en }; }

  function won(n) {
    if (n == null || isNaN(n)) return '';
    return '₩' + Math.round(n).toLocaleString('en-US');
  }

  /* ------------------------------------------------------------------ statutes */
  var STATUTES = {
    arvpo20: {
      law: B('질서위반행위규제법', 'Act on the Regulation of Violations of Public Order'),
      article: B('제20조①', 'art. 20(1)'),
      asOf: B('시행 2026. 10. 2.', 'in force 2 Oct 2026'),
      quote: B('제20조(이의제기) ① 행정청의 과태료 부과에 불복하는 당사자는 제17조제1항에 따른 과태료 부과 통지를 받은 날부터 60일 이내에 해당 행정청에 서면으로 이의제기를 할 수 있다.',
        'Art. 20 (Objection) (1) A party who objects to an administrative fine may file a written objection with the agency within 60 days from the date of receipt of the notice of imposition under art. 17(1).'),
      glide: B('60일 이의제기', '60-day objection'),
    },
    arvpo21: {
      law: B('질서위반행위규제법', 'Act on the Regulation of Violations of Public Order'),
      article: B('제21조①', 'art. 21(1)'),
      asOf: B('시행 2026. 10. 2.', 'in force 2 Oct 2026'),
      quote: B('제21조(법원에의 통보) ① 제20조제1항에 따른 이의제기를 받은 행정청은 이의제기를 받은 날부터 14일 이내에 이에 대한 의견 및 증빙서류를 첨부하여 관할 법원에 통보하여야 한다.',
        'Art. 21 (Notice to the court) (1) An agency that receives an objection under art. 20(1) must send the objection, its opinion and evidence to the competent court within 14 days.'),
      glide: B('법원 통보 14일', 'notice to court in 14 days'),
    },
    arvpo24: {
      law: B('질서위반행위규제법', 'Act on the Regulation of Violations of Public Order'),
      article: B('제24조①②', 'art. 24(1)–(2)'),
      asOf: B('시행 2026. 10. 2.', 'in force 2 Oct 2026'),
      quote: B('제24조(가산금 징수 및 체납처분 등) ① 행정청은 당사자가 납부기한까지 과태료를 납부하지 아니한 때에는 납부기한을 경과한 날부터 체납된 과태료에 대하여 100분의 3에 상당하는 가산금을 징수한다. ② … 납부기한이 경과한 날부터 매 1개월이 경과할 때마다 체납된 과태료의 1천분의 12에 상당하는 가산금(중가산금)을 … 가산하여 징수한다. 이 경우 중가산금을 가산하여 징수하는 기간은 60개월을 초과하지 못한다.',
        'Art. 24 (Late charges) (1) If a fine is not paid by the due date, the agency adds a 3% late charge from the day after the due date. (2) For each month thereafter it adds a further 1.2% (for up to 60 months).'),
      glide: B('3% + 월 1.2% 가산금', '3% + 1.2%/month late charge'),
    },
    arvpo16: {
      law: B('질서위반행위규제법', 'Act on the Regulation of Violations of Public Order'),
      article: B('제16조①', 'art. 16(1)'),
      asOf: B('시행 2026. 10. 2.', 'in force 2 Oct 2026'),
      quote: B('제16조(사전통지 및 의견 제출 등) ① 행정청이 질서위반행위에 대하여 과태료를 부과하고자 하는 때에는 미리 당사자에게 대통령령으로 정하는 사항을 통지하고, 10일 이상의 기간을 정하여 의견을 제출할 기회를 주어야 한다. …',
        'Art. 16 (Prior notice and submission of opinion) (1) Before imposing a fine, an agency must notify the party in advance and give at least 10 days to submit an opinion.'),
      glide: B('사전통지 · 10일 이상 의견', 'prior notice · 10+ days to reply'),
    },
    arvpo18: {
      law: B('질서위반행위규제법', 'Act on the Regulation of Violations of Public Order'),
      article: B('제18조①②', 'art. 18(1)–(2)'),
      asOf: B('시행 2026. 10. 2.', 'in force 2 Oct 2026'),
      quote: B('제18조(자진납부자에 대한 과태료 감경) ① 행정청은 당사자가 제16조에 따른 의견 제출 기한 이내에 과태료를 자진하여 납부하고자 하는 경우에는 대통령령으로 정하는 바에 따라 과태료를 감경할 수 있다. ② 당사자가 제1항에 따라 감경된 과태료를 납부한 경우에는 해당 질서위반행위에 대한 과태료 부과 및 징수절차는 종료한다.',
        'Art. 18 (Reduction for voluntary payment) (1) If a party wishes to pay the fine voluntarily within the period for submitting an opinion under art. 16, the agency may reduce it as prescribed by presidential decree. (2) Once the reduced fine is paid, the imposition and collection process ends.'),
      glide: B('자진납부 감경', 'reduction for paying early'),
    },
    arvpoDecree5: {
      law: B('질서위반행위규제법 시행령', 'Enforcement Decree of the Act on the Regulation of Violations of Public Order'),
      article: B('제5조', 'art. 5'),
      asOf: B('시행 2026. 6. 30.', 'in force 30 Jun 2026'),
      quote: B('제5조(자진납부자에 대한 과태료 감경) 법 제18조제1항에 따라 자진납부하는 경우 감경할 수 있는 금액은 부과될 과태료의 100분의 20의 범위 이내로 한다.',
        'Art. 5: For a voluntary payment under art. 18(1) of the Act, the reduction may be up to 20% of the fine that would be imposed.'),
      glide: B('감경 상한 20%', 'reduction cap 20%'),
    },
    arvpoDecree2_2: {
      law: B('질서위반행위규제법 시행령', 'Enforcement Decree of the Act on the Regulation of Violations of Public Order'),
      article: B('제2조의2', 'art. 2-2'),
      asOf: B('시행 2026. 6. 30.', 'in force 30 Jun 2026'),
      quote: B('제2조의2: 국민기초생활수급자, 한부모가족 보호대상자, 장애인, 국가유공자(상이등급 3급 이상), 미성년자에게는 해당 과태료 금액의 100분의 50 범위에서 감경할 수 있다.',
        'Art. 2-2: A reduction of up to 50% is available for basic livelihood recipients, single-parent families, persons with disabilities, persons of distinguished service (grade 3 or above), and minors.'),
      glide: B('취약계층 50% 감경', '50% reduction for eligible groups'),
    },
    rta164: {
      law: B('도로교통법', 'Road Traffic Act'),
      article: B('제164조①②', 'art. 164(1)–(2)'),
      asOf: B('시행 2026. 12. 3.', 'in force 3 Dec 2026'),
      quote: B('제164조(범칙금의 납부) ① 제163조에 따라 범칙금 납부통고서를 받은 사람은 10일 이내에 … 범칙금을 내야 한다. ② 제1항에 따른 납부기간에 범칙금을 내지 아니한 사람은 납부기간이 끝나는 날의 다음 날부터 20일 이내에 통고받은 범칙금에 100분의 20을 더한 금액을 내야 한다.',
        'Art. 164 (Payment) (1) A person served with a 통고서 must pay within 10 days. (2) A person who does not pay within that period must pay the amount plus 20% within 20 days from the day after that period ends.'),
      glide: B('10일 100% → 20일 120%', '10 days 100% → 20 days 120%'),
    },
    rta165: {
      law: B('도로교통법', 'Road Traffic Act'),
      article: B('제165조①·②', 'art. 165(1)–(2)'),
      asOf: B('시행 2026. 12. 3.', 'in force 3 Dec 2026'),
      quote: B('제165조(통고처분 불이행자 등의 처리) ① 경찰서장은 … 제164조제2항에 따른 납부기간에 범칙금을 납부하지 아니한 사람에 대해서는 지체 없이 즉결심판을 청구하여야 한다. 다만, … 즉결심판이 청구되기 전까지 통고받은 범칙금액에 100분의 50을 더한 금액을 납부한 사람에 대해서는 그러하지 아니하다. ② … 즉결심판의 선고 전까지 통고받은 범칙금액에 100분의 50을 더한 금액을 내고 납부를 증명하는 서류를 제출하면 … 즉결심판 청구를 취소하여야 한다.',
        'Art. 165 (Non-payment) (1) If the 20-day period ends unpaid, the police chief must request a summary trial – unless the person pays the amount plus 50% before the request. (2) If the person pays plus 50% before the summary judgment is pronounced, the request is cancelled.'),
      glide: B('즉결심판 · 150% 납부', 'summary trial · pay 150%'),
    },
    quick14: {
      law: B('즉결심판에 관한 절차법', 'Act on Summary Trial Procedures'),
      article: B('제14조①', 'art. 14(1)'),
      asOf: B('현행', 'current'),
      quote: B('제14조(정식재판의 청구) ① 즉결심판의 선고·고지를 받은 피고인은 선고·고지를 받은 날부터 7일 이내에 … 정식재판의 청구를 할 수 있다.',
        'Art. 14(1): A defendant given a summary judgment may request a formal trial within 7 days.'),
      glide: B('정식재판 7일', 'formal trial within 7 days'),
    },
    lsta90: {
      law: B('지방세기본법', 'Framework Act on Local Taxes'),
      article: B('제90조', 'art. 90'),
      asOf: B('시행 2026. 10. 2.', 'in force 2 Oct 2026'),
      quote: B('제90조(이의신청) 이의신청을 하려면 그 처분이 있은 것을 안 날(처분의 통지를 받았을 때에는 그 통지를 받은 날)부터 90일 이내에 대통령령으로 정하는 바에 따라 불복의 사유를 적어 … 이의신청을 하여야 한다.',
        'Art. 90 (Objection): An objection must be filed within 90 days from the day the person learned of the disposition (or received the notice), stating the grounds.'),
      glide: B('이의신청 90일', '90-day objection'),
    },
    lsta91: {
      law: B('지방세기본법', 'Framework Act on Local Taxes'),
      article: B('제91조①·③', 'art. 91(1), (3)'),
      asOf: B('시행 2026. 10. 2.', 'in force 2 Oct 2026'),
      quote: B('제91조(심판청구) ① 이의신청을 거친 후에 심판청구를 할 때에는 이의신청에 대한 결정 통지를 받은 날부터 90일 이내에 조세심판원장에게 심판청구를 하여야 한다. ③ 이의신청을 거치지 아니하고 바로 심판청구를 할 때에는 그 처분이 있은 것을 안 날(처분의 통지를 받았을 때에는 통지받은 날)부터 90일 이내에 … 심판청구를 하여야 한다.',
        'Art. 91 (Appeal to the Tax Tribunal) (1) After an objection, a request must be filed within 90 days of receiving the decision. (3) Without an objection: within 90 days of learning of the disposition.'),
      glide: B('심판청구 90일', 'Tax Tribunal 90 days'),
    },
    lsta55: {
      law: B('지방세기본법', 'Framework Act on Local Taxes'),
      article: B('제55조① 3·4', 'art. 55(1)3–4'),
      asOf: B('시행 2026. 10. 2.', 'in force 2 Oct 2026'),
      quote: B('제55조(납부지연가산세) ① 납세고지서에 따른 납부기한까지 납부하지 아니한 세액 × 100분의 3 (제3호), 납세고지서에 따른 납부기한이 지난 날부터 1개월이 지날 때마다 계산한 금액 (제4호). 같은 조 제4항: 납세고지서별·세목별 세액이 45만원 미만인 경우에는 제4호의 가산세를 적용하지 아니한다.',
        'Art. 55 (Late-payment penalty) (1)3: 3% of the unpaid tax; (1)4: a further amount for each month after the due date (not applied where the tax bill is under ₩450,000 – para. 4).'),
      glide: B('3% + 월 0.66% 가산세', '3% + 0.66%/month penalty'),
    },
    nta66: {
      law: B('국세기본법', 'Framework Act on National Taxes'),
      article: B('제66조⑥·제61조①', 'art. 66(6) → art. 61(1)'),
      asOf: B('시행 2026. 10. 2.', 'in force 2 Oct 2026'),
      quote: B('제66조(이의신청) ⑥ 이의신청에 관하여는 제61조제1항·제3항 및 제4항 …을 준용한다. 제61조(청구기간) ① 심사청구는 해당 처분이 있음을 안 날(처분의 통지를 받은 때에는 그 받은 날)부터 90일 이내에 제기하여야 한다.',
        'Art. 66(6) applies art. 61(1)–(4) to objections. Art. 61(1): a request must be filed within 90 days from the day the person learned of the disposition (or received the notice).'),
      glide: B('이의신청 90일', '90-day objection'),
    },
    nta68: {
      law: B('국세기본법', 'Framework Act on National Taxes'),
      article: B('제68조①·제66조⑥', 'art. 68(1) · art. 66(6)'),
      asOf: B('시행 2026. 10. 2.', 'in force 2 Oct 2026'),
      quote: B('제68조(청구기간) ① 심판청구는 해당 처분이 있음을 안 날(처분의 통지를 받은 때에는 그 받은 날)부터 90일 이내에 제기하여야 한다. 이의신청·심사청구·심판청구는 거치지 않고 바로 심판청구를 할 수 있다(제55조③).',
        'Art. 68(1): a request to the Tax Tribunal must be filed within 90 days from the day the person learned of the disposition. A taxpayer may go straight to review or the Tax Tribunal without an objection (art. 55(3)).'),
      glide: B('심판청구 90일', 'Tax Tribunal 90 days'),
    },
    apa27: {
      law: B('행정심판법', 'Administrative Appeals Act'),
      article: B('제27조①·③', 'art. 27(1), (3)'),
      asOf: B('시행 2023. 3. 21.', 'in force 21 Mar 2023'),
      quote: B('제27조(심판청구의 기간) ① 행정심판은 처분이 있음을 알게 된 날부터 90일 이내에 청구하여야 한다. ③ 행정심판은 처분이 있었던 날부터 180일이 지나면 청구하지 못한다. 다만, 정당한 사유가 있는 경우에는 그러하지 아니하다.',
        'Art. 27 (Time to appeal) (1) An appeal must be filed within 90 days from the day the person learned of the disposition. (3) No appeal after 180 days from the disposition, unless there is just cause.'),
      glide: B('행정심판 90일 · 상한 180일', 'appeal 90 days · cap 180 days'),
    },
    aca20: {
      law: B('행정소송법', 'Administrative Litigation Act'),
      article: B('제20조①·②', 'art. 20(1)–(2)'),
      asOf: B('시행 2026. 5. 12.', 'in force 12 May 2026'),
      quote: B('제20조(제소기간) ① 취소소송은 처분등이 있음을 안 날부터 90일 이내에 제기하여야 한다. … ② 취소소송은 처분등이 있은 날부터 1년 …을 경과하면 이를 제기하지 못한다. 다만, 정당한 사유가 있는 때에는 그러하지 아니하다.',
        'Art. 20 (Limitation) (1) A revocation suit must be filed within 90 days from the day the plaintiff learned of the disposition. (2) No suit after one year from the disposition, unless there is just cause.'),
      glide: B('행정소송 90일 · 상한 1년', 'lawsuit 90 days · cap 1 year'),
    },
    ipa18: {
      law: B('공공기관의 정보공개에 관한 법률', 'Official Information Disclosure Act'),
      article: B('제18조①', 'art. 18(1)'),
      asOf: B('시행 2023. 11. 17.', 'in force 17 Nov 2023'),
      quote: B('제18조(이의신청) ① 청구인이 정보공개와 관련한 공공기관의 비공개 결정 또는 부분 공개 결정에 대하여 불복이 있거나 … 결정 통지를 받은 날 …부터 30일 이내에 해당 공공기관에 문서로 이의신청을 할 수 있다.',
        'Art. 18(1) (Objection): A requester who objects to a non-disclosure or partial-disclosure decision may file a written objection with the public institution within 30 days from receiving the decision notice.'),
      glide: B('이의신청 30일', '30-day objection'),
    },
    ipa19: {
      law: B('공공기관의 정보공개에 관한 법률', 'Official Information Disclosure Act'),
      article: B('제19조②', 'art. 19(2)'),
      asOf: B('시행 2023. 11. 17.', 'in force 17 Nov 2023'),
      quote: B('제19조(행정심판) ② 청구인은 제18조에 따른 이의신청 절차를 거치지 아니하고 행정심판을 청구할 수 있다.',
        'Art. 19(2): A requester may file an administrative appeal without going through the objection procedure of art. 18.'),
      glide: B('이의신청 없이 행정심판', 'appeal without objection'),
    },
    basic6: {
      law: B('행정기본법', 'Framework Act on Administration'),
      article: B('제6조①', 'art. 6(1)'),
      asOf: B('시행 2026. 3. 19.', 'in force 19 Mar 2026'),
      quote: B('제6조(행정에 관한 기간의 계산) ① 행정에 관한 기간의 계산에 관하여는 이 법 또는 다른 법령등에 특별한 규정이 있는 경우를 제외하고는 「민법」을 준용한다.',
        'Art. 6(1): Unless special rules provide otherwise, periods in administrative matters are counted under the Civil Code.'),
      glide: B('민법 준용', 'Civil Code counting applies'),
    },
    civil157: {
      law: B('민법', 'Civil Code'),
      article: B('제157조', 'art. 157'),
      asOf: B('시행 2026. 3. 17.', 'in force 17 Mar 2026'),
      quote: B('제157조(기간의 기산점) 기간을 일, 주, 월 또는 연으로 정한 때에는 기간의 초일은 산입하지 아니한다.',
        'Art. 157 (Start of a period): When a period is fixed in days, weeks, months or years, the first day is not counted.'),
      glide: B('초일 불산입', 'first day not counted'),
    },
    civil161: {
      law: B('민법', 'Civil Code'),
      article: B('제161조', 'art. 161'),
      asOf: B('시행 2026. 3. 17.', 'in force 17 Mar 2026'),
      quote: B('제161조(공휴일 등과 기간의 만료점) 기간의 말일이 토요일 또는 공휴일에 해당한 때에는 기간은 그 익일로 만료한다.',
        'Art. 161 (Expiry on a holiday): If the last day falls on a Saturday or a public holiday, the period expires on the following day.'),
      glide: B('말일이 주말·공휴일이면 다음 영업일', 'if the last day is a weekend or holiday → next working day'),
    },
  };

  /* ------------------------------------------------------------------ types */
  var TYPES = {
    fine_imposed: {
      label: B('과태료 부과 통지서', '과태료 fine notice (imposed)'),
      short: B('과태료 부과', '과태료 imposed'),
      blurb: B('이미 부과가 끝난 과태료. 60일 안에 이의제기하거나 그 전에 납부합니다.', 'A fine that has already been imposed. Object within 60 days or pay.'),
      letterType: 'objection',
      extraStatutes: ['arvpo21', 'arvpo24', 'basic6', 'civil157', 'civil161'],
    },
    fine_pre: {
      label: B('과태료 부과 사전통지서', '과태료 pre-notice (before imposition)'),
      short: B('과태료 사전통지', '과태료 pre-notice'),
      blurb: B('과태료를 부과하기 전 단계. 의견을 내거나, 기한 안에 자진납부하면 20% 감경됩니다.', 'Before the fine is imposed. Submit an opinion, or pay within the period for up to 20% off.'),
      letterType: 'opinion',
      extraStatutes: ['arvpo18', 'arvpoDecree2_2', 'basic6', 'civil157', 'civil161'],
    },
    fine_traffic: {
      label: B('범칙금 납부통고서', 'Traffic 통고서 (범칙금)'),
      short: B('범칙금 통고', '범칙금 notice'),
      blurb: B('교통 범칙금. 10일 안에 100%, 놓치면 20일 안에 120%, 그 뒤엔 법원(즉결심판)입니다.', 'A traffic fine. 100% within 10 days, 120% within the next 20, then a summary trial.'),
      letterType: null,
      extraStatutes: ['rta165', 'quick14', 'basic6', 'civil157', 'civil161'],
    },
    local_tax: {
      label: B('지방세 납세고지서', 'Local tax bill'),
      short: B('지방세 고지', 'Local tax'),
      blurb: B('취득세·재산세·자동차세 같은 지방세. 적힌 납부기한과 90일 이의신청이 핵심입니다.', 'A local tax bill (acquisition, property, car tax). The due date and a 90-day objection.'),
      letterType: 'local_tax',
      extraStatutes: ['lsta91', 'basic6', 'civil157', 'civil161'],
    },
    national_tax: {
      label: B('국세 납세고지서', 'National tax bill'),
      short: B('국세 고지', 'National tax'),
      blurb: B('소득세·부가가치세 같은 국세. 납부기한과 90일 이의신청·심판청구가 핵심입니다.', 'A national tax bill. The due date plus a 90-day objection or Tax Tribunal request.'),
      letterType: 'national_tax',
      extraStatutes: ['nta68', 'basic6', 'civil157', 'civil161'],
    },
    admin_disposition: {
      label: B('행정처분 통지서', 'Administrative disposition'),
      short: B('행정처분', 'Administrative order'),
      blurb: B('영업정지·면허취소처럼 권리를 제한하는 처분. 행정심판 90일(상한 180일)이 열쇠입니다.', 'A licence suspension, cancellation or similar order. A 90-day appeal (180-day cap).'),
      letterType: 'admin_appeal',
      extraStatutes: ['aca20', 'basic6', 'civil157', 'civil161'],
    },
    info_denial: {
      label: B('정보공개 비공개 결정 통지서', 'Information-disclosure denial'),
      short: B('정보공개 비공개', 'Disclosure denial'),
      blurb: B('정보공개 청구를 거절한 결정. 30일 안에 이의신청, 또는 바로 행정심판입니다.', 'A decision refusing an information request. Object within 30 days, or appeal directly.'),
      letterType: 'info_objection',
      extraStatutes: ['ipa19', 'apa27', 'basic6', 'civil157', 'civil161'],
    },
    unknown: {
      label: B('알 수 없는 공문', 'Unrecognised notice'),
      short: B('기타 공문', 'Other notice'),
      blurb: B('문서 종류를 알아보지 못했습니다. 아래에서 유형을 직접 고를 수 있어요.', "Couldn't tell the type. Pick it below."),
      letterType: null,
      extraStatutes: ['apa27', 'aca20', 'basic6', 'civil157', 'civil161'],
    },
  };

  /* ------------------------------------------------------------------ clock makers */
  function periodClock(id, kind, opts, startISO, days) {
    var p = T.periodEnd(startISO, days);
    var st = STATUTES[opts.statuteId];
    return {
      id: id,
      kind: kind,
      title: opts.title,
      tagline: opts.tagline,
      date: p ? p.date : null,
      rawDate: p ? p.raw : null,
      rolled: p ? p.rolled : false,
      skipped: p ? p.skipped : [],
      trace: p ? { kind: 'period', start: startISO, day1: p.day1, raw: p.raw, end: p.date, days: days, rolled: p.rolled, skipped: p.skipped } : null,
      statuteId: opts.statuteId,
      explain: opts.explain || null,
      ifMissed: opts.ifMissed || null,
      amount: opts.amount == null ? null : opts.amount,
      severity: opts.severity || 'secondary',
      hero: !!opts.hero,
      note: opts.note || null,
    };
  }

  function statedClock(id, kind, opts, iso) {
    var p = T.statedEnd(iso);
    return {
      id: id,
      kind: kind,
      title: opts.title,
      tagline: opts.tagline,
      date: p ? p.date : null,
      rawDate: iso,
      rolled: p ? p.rolled : false,
      skipped: p ? p.skipped : [],
      trace: p ? { kind: 'stated', stated: iso, raw: iso, end: p.date, rolled: p.rolled, skipped: p.skipped } : null,
      statuteId: opts.statuteId || null,
      explain: opts.explain || null,
      ifMissed: opts.ifMissed || null,
      amount: opts.amount == null ? null : opts.amount,
      severity: opts.severity || 'secondary',
      hero: !!opts.hero,
      note: opts.note || null,
    };
  }

  function openEndedClock(id, kind, opts) {
    return {
      id: id, kind: kind,
      title: opts.title, tagline: opts.tagline,
      date: null, rawDate: null, rolled: false, skipped: [],
      trace: null,
      statuteId: opts.statuteId || null,
      explain: opts.explain || null,
      ifMissed: opts.ifMissed || null,
      amount: opts.amount == null ? null : opts.amount,
      severity: opts.severity || 'info',
      hero: false,
      note: opts.note || null,
      openEnded: true,
    };
  }

  /* ------------------------------------------------------------------ builders */
  function buildFineImposed(f) {
    var clocks = [], amount = f.amount;
    var pct3 = amount ? Math.round(amount * 1.03) : null;
    var monthly = amount ? Math.round(amount * 0.012) : null;
    var missedText = amount
      ? B('납부기한이 지나면 3% 가산금(' + won(pct3) + ')이 붙고, 그 뒤 매월 1.2% 중가산금(' + won(monthly) + '/월, 최대 60개월)이 더해집니다. 이의제기 기간까지 지나면 처분이 확정되고, 국세·지방세 체납처분의 예에 따라 강제징수(계좌·재산 압류 등)로 이어집니다.',
        'After the due date a 3% late charge (' + won(pct3) + ') is added, then 1.2% for each month unpaid (' + won(monthly) + '/month, up to 60 months). Once the objection period also passes the fine is final and can be collected like unpaid tax (bank account or property seizure).')
      : B('납부기한이 지나면 3% 가산금과 매월 1.2% 중가산금(최대 60개월)이 붙고, 국세·지방세 체납처분의 예에 따라 강제징수로 이어집니다.',
        'After the due date a 3% late charge and 1.2% per month (up to 60 months) are added, and it can be collected like unpaid tax.');

    clocks.push(periodClock('objection', 'appeal', {
      title: B('이의제기', 'File an objection'),
      tagline: B('통지를 받은 날부터 60일', '60 days from receipt'),
      statuteId: 'arvpo20',
      explain: B('「질서위반행위규제법」 제20조①에 따라 과태료 부과 통지를 받은 날부터 60일 이내에 부과청에 서면으로 이의제기를 할 수 있습니다. 이의제기가 접수되면 부과처분은 효력을 잃고, 부과청이 14일 이내에 관할 법원에 통보해 법원의 과태료 재판으로 넘어갑니다(제21조).',
        'Under art. 20(1) you can file a written objection with the agency within 60 days of receiving the notice. Once filed, the fine loses effect; the agency sends it to the competent court within 14 days (art. 21) and a court reviews the fine.'),
      ifMissed: B('이의제기 기간이 지나면 이 처분은 그대로 확정됩니다. 사실이 아니라는 사정이 있어도 더는 다툴 수 없습니다.',
        'When the 60 days end the fine becomes final; it can no longer be challenged even if it was wrong.'),
      severity: 'primary', hero: true,
    }, f.received, 60));

    if (f.paymentDeadline) {
      clocks.push(statedClock('pay', 'pay', {
        title: B('납부기한', 'Payment due'),
        tagline: B('통지서에 적힌 날짜', 'date written on the notice'),
        statuteId: 'arvpo24',
        amount: amount,
        explain: B('통지서에 적힌 납부기한입니다. 이 날까지 납부하면 처분이 끝나고, 넘기면 제24조에 따라 가산금이 붙습니다.',
          'The due date printed on the notice. Paying by this day closes the matter; after it, late charges under art. 24 apply.'),
        ifMissed: missedText,
        severity: 'secondary',
      }, f.paymentDeadline));
    }

    if (amount) {
      clocks.push(openEndedClock('pay_anytime', 'pay', {
        title: B('지금 납부하면', 'Paying now'),
        tagline: B('납부하면 사건 종결', 'Paying closes the matter'),
        amount: amount,
        explain: B('납부기한 전에 납부하면 가산금 없이 종결됩니다. 다만 납부는 처분을 받아들이는 것으로, 납부한 뒤에는 다툼이 어렵습니다. 20% 자진납부 감경은 사전통지 단계의 제도라 이 통지서에는 적용되지 않습니다.',
          'Paying before the due date closes the matter with no late charge — but paying accepts the fine, and getting it back is hard. The 20% voluntary-payment reduction belongs to the pre-notice stage, not to an imposed fine like this.'),
        severity: 'info',
      }));
    }

    return {
      clocks: clocks,
      notes: [
        B('이 문서는 이미 과태료가 부과된 통지서입니다. 20% 자진납부 감경은 과태료를 부과하기 전 사전통지 단계(의견 제출 기한 내)의 제도예요.',
          'This is an imposed fine, after the pre-notice stage. The 20% reduction applies only to voluntary payment during the earlier pre-notice stage.'),
        B('60일은 "통지를 받은 날"부터 셉니다. 문서에 적힌 통지일과 실제로 받은 날이 다르면 위의 받은 날을 고쳐 보세요 — 기한이 달라집니다.',
          'The 60 days run from the day you received the notice. If that differs from the date printed on it, change the receipt date above — the deadline moves.'),
      ],
      paths: [
        { tone: 'appeal', title: B('이의제기', 'Object'), when: B('60일 이내', 'within 60 days'), body: B('서면 이의제기서를 부과청에 제출합니다. 접수되면 부과처분 효력이 사라지고 법원의 과태료 재판으로 넘어갑니다. 다툴 근거(사진·영상·사실관계)가 있을 때 고르세요. 아래에서 초안을 만들 수 있습니다.', 'File the written objection with the agency. It cancels the fine and sends the case to court. Choose this when you have evidence or a factual defence — draft it below.') },
        { tone: 'pay', title: B('납부', 'Pay'), when: B('납부기한까지', 'by the due date'), body: B('가산금 없이 끝냅니다. 다만 납부하면 사실상 처분을 받아들이는 것이어서 나중에 다투기 어렵습니다.', 'Closes the matter with no late charge — but paying is accepting the fine, and challenging it later is hard.') },
        { tone: 'miss', title: B('아무것도 하지 않으면', 'If you do nothing'), when: B('기한 경과 후', 'after the deadline'), body: missedText },
      ],
      checklist: [
        B('통지서에 적힌 통지일과 내가 실제로 받은 날을 대조했습니다.', 'I compared the notice date with the day I actually received it.'),
        B('위반 일시·장소·차량번호가 사실과 같은지 확인했습니다.', 'I checked the time, place and vehicle number against what happened.'),
        B('단속 사진·영상·블랙박스처럼 다툴 근거를 확보했습니다.', 'I secured the evidence: photos, video, dashcam footage.'),
        B('제출할 곳(부과청)과 방법(방문·우편·팩스)을 확인했습니다.', 'I confirmed where to file (the agency) and how (in person, post, fax).'),
        B('이의제기 기한 안에는 납부하지 않고 결과를 기다리기로 했습니다.', 'I will not pay before the objection deadline; I am waiting for the outcome.'),
        B('제출한 이의제기서 사본과 접수증(발송 기록)을 보관했습니다.', 'I kept a copy of the objection and the receipt or postal record.'),
      ],
      heroId: 'objection',
      letterType: 'objection',
    };
  }

  function buildFinePre(f) {
    var clocks = [], amount = f.amount;
    var discounted = amount ? Math.round(amount * 0.8) : null;
    var hasStated = !!f.opinionDeadline;

    if (hasStated) {
      clocks.push(statedClock('opinion', 'opinion', {
        title: B('의견 제출', 'Submit an opinion'),
        tagline: B('통지서에 적힌 기한', 'deadline written on the notice'),
        statuteId: 'arvpo16',
        explain: B('「질서위반행위규제법」 제16조①에 따라 행정청은 과태료를 부과하기 전에 10일 이상의 기간을 주어 의견을 제출할 기회를 줍니다. 이 통지서에 적힌 기한까지 서면 또는 구술로 의견을 내고 증거자료를 제출할 수 있어요.',
          'Under art. 16(1) the agency must give at least 10 days to state an opinion before imposing the fine. By the date written on this notice you can submit an opinion in writing or orally, with evidence.'),
        ifMissed: B('기한까지 의견을 내지 않으면 "의견이 없는 것"으로 보아 통지서의 과태료가 그대로 부과됩니다. 그 뒤 60일 안에 이의제기(제20조)는 할 수 있지만, 20% 감경 기회는 사라집니다.',
          'If no opinion is filed by the deadline, the agency treats it as no objection and imposes the fine as notified. You could still object within 60 days afterwards (art. 20), but the 20% reduction is gone.'),
        severity: 'primary', hero: true,
      }, f.opinionDeadline));
    } else {
      clocks.push(periodClock('opinion', 'opinion', {
        title: B('의견 제출', 'Submit an opinion'),
        tagline: B('최소 10일 (제16조①)', 'at least 10 days (art. 16(1))'),
        statuteId: 'arvpo16',
        explain: B('통지서에서 기한을 찾지 못했어요. 「질서위반행위규제법」 제16조①은 10일 이상의 기간을 주도록 정하고 있으므로, 받은 날부터 10일을 법정 최소 기한으로 계산했습니다. 통지서에 적힌 기한을 꼭 확인하세요.',
          'No deadline was found in the text. Art. 16(1) requires at least 10 days, so 10 days from receipt is shown as the statutory minimum — check the deadline printed on your notice.'),
        ifMissed: B('기한까지 의견을 내지 않으면 과태료가 그대로 부과됩니다.', 'Without an opinion by the deadline the fine is imposed as notified.'),
        severity: 'primary', hero: true,
        note: B('통지서에 적힌 기한이 우선입니다.', 'The deadline printed on the notice controls.'),
      }, f.received, 10));
    }

    var opinionDate = clocks[0].date;
    clocks.push(
      statedClock('discount', 'discount', {
        title: B('자진납부 감경', 'Pay early — up to 20% off'),
        tagline: B('의견 제출 기한 이내 납부', 'pay within the opinion period'),
        statuteId: 'arvpoDecree5',
        amount: discounted,
        explain: B('의견 제출 기한 이내에 과태료를 자진납부하면 「질서위반행위규제법」 제18조와 시행령 제5조에 따라 과태료의 100분의 20 범위에서 감경됩니다.' + (discounted ? ' 이 통지서의 금액 ' + won(amount) + '에 20%를 적용하면 ' + won(discounted) + '입니다(실제 감경액은 통지서에 적힌 금액을 따르세요).' : '') + ' 감경된 금액을 납부하면 절차가 종료되어 의견 제출과 이의제기를 할 수 없습니다(제18조②).',
          'Pay within the period for submitting an opinion and the fine can be cut by up to 20% under art. 18 and decree art. 5.' + (discounted ? ' On ' + won(amount) + ' that is ' + won(discounted) + ' (the amount printed on your notice controls).' : '') + ' Once the reduced fine is paid the process ends: you can no longer submit an opinion or object (art. 18(2)).'),
        ifMissed: B('기한이 지나면 감경은 없습니다. 과태료가 그대로 부과됩니다.', 'After the deadline there is no reduction: the full fine is imposed.'),
        severity: 'secondary',
      }, opinionDate));

    if (opinionDate) {
      clocks.push({
        id: 'imposed', kind: 'info',
        title: B('과태료 부과', 'Fine imposed'),
        tagline: B('의견이 없으면 그 다음 날', 'the day after, if no opinion'),
        date: T.addDays(opinionDate, 1),
        rawDate: T.addDays(opinionDate, 1),
        rolled: false, skipped: [], trace: null,
        statuteId: 'arvpo16',
        explain: B('의견을 내지 않으면 이 날부터 과태료가 부과됩니다. 그때부터 60일 안에 이의제기(제20조)를 할 수 있지만, 20% 감경은 이미 지나간 기회입니다.',
          'Without an opinion the fine is imposed from this day. You could then object within 60 days (art. 20), but the 20% reduction is already gone.'),
        ifMissed: null, amount: amount, severity: 'info', hero: false, note: null,
      });
    }

    return {
      clocks: clocks,
      notes: [
        B('20%는 법정 상한입니다(시행령 제5조). 실제 감경률은 위반 종류에 따라 다르며, 통지서에 적힌 "감경된 과태료납부고지서" 금액이 우선입니다.',
          '20% is the statutory ceiling (decree art. 5). The actual rate depends on the violation; the reduced amount printed on the notice controls.'),
        B('국민기초생활수급자, 한부모가족 보호대상자, 장애인, 국가유공자(상이등급 3급 이상), 미성년자는 기한 안에 증거자료를 내면 50% 범위에서 추가 감경될 수 있습니다(시행령 제2조의2). 자진납부 감경과 중복도 가능합니다.',
          'Basic livelihood recipients, single-parent families, persons with disabilities, decorated veterans (grade 3+) and minors can get a further reduction of up to 50% by filing evidence in time (decree art. 2-2), on top of the voluntary-payment reduction.'),
        B('의견을 내고 나면 행정청은 그 내용이 상당한 이유가 있을 때 과태료를 부과하지 않거나 통지 내용을 바꿀 수 있습니다(제16조③).',
          'If an opinion has substance the agency may drop the fine or change the notice (art. 16(3)).'),
      ],
      paths: [
        { tone: 'appeal', title: B('의견 제출', 'Submit an opinion'), when: B('기한 이내', 'by the deadline'), body: B('위반이 아니라는 사유와 증거를 서면·구술로 냅니다. 받아들여지면 과태료가 부과되지 않거나 금액이 바뀝니다. 아래에서 의견제출서 초안을 만들 수 있습니다.', 'State why it was not a violation, with evidence. If accepted the fine is dropped or reduced. Draft an opinion below.') },
        { tone: 'pay', title: B('자진납부 (최대 20% 감경)', 'Pay early (up to 20% off)'), when: B('기한 이내', 'by the deadline'), body: discounted ? B('기한 안에 자진납부하면 ' + won(amount) + ' → ' + won(discounted) + '까지 줄어듭니다. 납부하면 절차가 끝나고 더는 다툴 수 없습니다.', 'Pay in time and ' + won(amount) + ' can fall to ' + won(discounted) + '. Once paid the matter ends and cannot be challenged.') : B('기한 안에 자진납부하면 최대 20% 감경됩니다. 납부하면 더는 다툴 수 없습니다.', 'Paying in time can cut the fine by up to 20%. Once paid it cannot be challenged.') },
        { tone: 'miss', title: B('아무것도 하지 않으면', 'If you do nothing'), when: B('기한 경과 후', 'after the deadline'), body: B('의견이 없는 것으로 보아 과태료가 그대로 부과됩니다. 그 뒤 60일 안에 이의제기는 가능하지만 20% 감경은 사라집니다.', 'The agency deems no opinion filed and imposes the full fine. You can still object for 60 days, but the 20% reduction is lost.') },
      ],
      checklist: [
        B('통지서에 적힌 의견 제출 기한을 확인했습니다.', 'I confirmed the opinion deadline printed on the notice.'),
        B('다툴 사실이 있으면 의견제출서와 증거자료를 기한 안에 낼 준비가 됐습니다.', 'If there is a defence, I have the opinion form and evidence ready to file in time.'),
        B('자진납부하면 20% 감경되지만, 납부하면 의견 제출과 이의제기를 할 수 없다는 점을 확인했습니다.', 'I understand voluntary payment cuts 20% but closes the door on an opinion and an objection.'),
        B('수급자·한부모·장애인·국가유공자·미성년자라면 50% 추가 감경 자료를 준비했습니다.', 'If eligible (basic livelihood, single parent, disability, veteran, minor) I prepared evidence for the extra 50% reduction.'),
        B('감경 금액은 통지서에 적힌 "감경된 과태료납부고지서"를 따랐습니다.', 'I took the reduced amount from the payment slip attached to the notice.'),
        B('의견을 내지 않으면 과태료가 그대로 부과된다는 점을 확인했습니다.', 'I understand that without an opinion the fine is imposed as notified.'),
      ],
      heroId: 'opinion',
      letterType: 'opinion',
    };
  }

  function buildFineTraffic(f) {
    var clocks = [], amount = f.amount;
    var a1 = amount || null;
    var a2 = amount ? Math.round(amount * 1.2) : null;
    var a3 = amount ? Math.round(amount * 1.5) : null;

    var pay10 = periodClock('pay10', 'pay', {
      title: B('1차 납부', 'First payment window'),
      tagline: B('통고서를 받은 날부터 10일 · 100%', '10 days from receipt · 100%'),
      statuteId: 'rta164',
      amount: a1,
      explain: B('「도로교통법」 제164조①에 따라 범칙금 납부통고서를 받은 날부터 10일 이내에 범칙금을 내면 그 범칙행위로 다시 벌을 받지 않습니다.',
        'Under art. 164(1) you pay the amount within 10 days of receiving the notice; once paid you cannot be punished again for the violation.'),
      ifMissed: B('10일이 지나면 100%로는 낼 수 없고, 다음 20일 동안은 120%를 내야 합니다(제164조②).',
        'After 10 days you can no longer pay 100%; for the next 20 days the amount is 120% (art. 164(2)).'),
      severity: 'primary', hero: true,
    }, f.received, 10);

    var pay20 = periodClock('pay20', 'pay', {
      title: B('2차 납부 (120%)', 'Second payment window (120%)'),
      tagline: B('1차 기간이 끝난 다음 날부터 20일', '20 days from the day after the first window'),
      statuteId: 'rta164',
      amount: a2,
      explain: B('「도로교통법」 제164조②: 납부기간이 끝나는 날의 다음 날부터 20일 이내에 통고받은 범칙금에 100분의 20을 더한 금액을 냅니다.' + (a2 ? ' ' + won(amount) + '의 120%는 ' + won(a2) + '입니다.' : ''),
        'Art. 164(2): within 20 days from the day after the first period ends, pay the amount plus 20%.' + (a2 ? ' ' + won(amount) + ' × 120% = ' + won(a2) + '.' : '')),
      ifMissed: B('이 기간에도 내지 않으면 경찰서장이 지체 없이 즉결심판을 청구합니다(제165조①). 즉결심판에서 20만원 이하의 벌금·구류 또는 과료가 선고될 수 있습니다.',
        'If this window is missed too, the police chief must request a summary trial (art. 165(1)). The court may fine up to ₩200,000, detain or impose a minor penalty.'),
      severity: 'secondary',
    }, pay10.date, 20);
    if (pay20.trace) pay20.trace.chained = true;

    clocks.push(pay10, pay20);

    clocks.push(openEndedClock('pay50', 'pay', {
      title: B('즉결심판 전 150% 납부', 'Pay 150% before the summary trial'),
      tagline: B('기한은 사건마다 다름', 'timing depends on the case'),
      statuteId: 'rta165',
      amount: a3,
      explain: B('2차 기간이 지나면 경찰서장은 즉결심판을 청구합니다. 청구되기 전까지 통고받은 범칙금의 100분의 50을 더한 금액' + (a3 ? '(' + won(a3) + ')' : '') + '을 납부하면 즉결심판을 청구하지 않고, 청구된 뒤에도 선고 전까지 납부하면 청구가 취소됩니다(제165조①·②).',
        'After the second window the police chief requests a summary trial. Pay the amount plus 50%' + (a3 ? ' (' + won(a3) + ')' : '') + ' before the request and none is filed; if already filed, paying before judgment cancels it (art. 165(1)–(2)).'),
      severity: 'info',
    }));

    clocks.push(openEndedClock('formal_trial', 'appeal', {
      title: B('정식재판 청구', 'Request a formal trial'),
      tagline: B('즉결심판 선고일부터 7일', '7 days from the summary judgment'),
      statuteId: 'quick14',
      explain: B('즉결심판 선고·고지를 받은 날부터 7일 이내에 정식재판을 청구할 수 있습니다(즉결심판에 관한 절차법 제14조①).',
        'Within 7 days of the summary judgment being pronounced you may request a formal trial (Summary Trial Act art. 14(1)).'),
      severity: 'info',
    }));

    return {
      clocks: clocks,
      notes: [
        B('범칙금에는 과태료의 "이의제기" 같은 행정청 내 불복 절차가 없습니다. 다투려면 납부하지 않고 법원의 즉결심판 판단을 받는 방식입니다.',
          'Unlike a 과태료, a 범칙금 has no objection procedure inside the agency. To contest it you do not pay and let the court decide in a summary trial.'),
        B('이 기간은 행정기본법 제6조에 따라 민법 방식(초일 불산입, 말일이 주말·공휴일이면 다음 영업일)으로 계산했어요. 돈을 내는 기간은 국민에게 불리하게 계산하지 않습니다(같은 조 제2항 단서).',
          'Counted under Framework Act on Administration art. 6 → Civil Code (first day not counted; a last day on a weekend or holiday moves to the next working day). The proviso of art. 6(2) keeps payment periods from being counted against thepayer.'),
      ],
      paths: [
        { tone: 'pay', title: B('10일 안에 100% 납부', 'Pay 100% within 10 days'), when: B('1차 기간', 'first window'), body: B('통고받은 금액을 그대로 내고 사건을 끝냅니다. 다시 벌을 받지 않습니다.', 'Pay the notified amount and the matter ends. No further punishment for this act.') },
        { tone: 'warn', title: B('20일 안에 120% 납부', 'Pay 120% within 20 days'), when: B('2차 기간', 'second window'), body: B('1차 기간을 놓쳤다면 다음 20일 안에 20%를 더해 냅니다.', 'If the first window is gone, pay 20% more within the next 20 days.') },
        { tone: 'appeal', title: B('납부하지 않고 법원으로', 'Do not pay — go to court'), when: B('2차 기간까지 미납 시', 'after the second window'), body: B('경찰서장이 즉결심판을 청구합니다. 선고 전까지 150%를 내면 청구가 취소됩니다. 불복할 증거(블랙박스·사진·표지 상태)를 준비하세요.', 'The police chief requests a summary trial. Paying 150% before judgment cancels it. Prepare your evidence (dashcam, photos, signage).') },
      ],
      checklist: [
        B('통고서를 받은 날을 확인했습니다(기한 계산의 기준).', 'I confirmed the day I received the notice — the basis for both windows.'),
        B('10일 안에 기본 범칙금을 낼 수 있는지 확인했습니다(납부 영수증 보관).', 'I checked whether I can pay the base amount within 10 days (keep the receipt).'),
        B('놓쳤다면 2차 기간(20일, 120%) 안에 낼 수 있는지 확인했습니다.', 'If missed, I checked whether I can pay 120% within the next 20 days.'),
        B('불복할 생각이라면 납부하지 말고, 블랙박스·현장 사진·표지 상태 등 증거를 확보했습니다.', 'If contesting, I have not paid, and I secured evidence: dashcam, photos, road signage.'),
        B('즉결심판 청구 전 150%를 내면 청구가 취소된다는 점을 확인했습니다.', 'I understand paying 150% before the summary-trial request cancels it.'),
        B('정식재판 청구는 선고·고지 받은 날부터 7일 이내라는 점을 확인했습니다.', 'I understand a formal trial must be requested within 7 days of the judgment.'),
      ],
      heroId: 'pay10',
      letterType: null,
    };
  }

  function buildLocalTax(f) {
    var clocks = [], amount = f.amount;
    var pct3 = amount ? Math.round(amount * 1.03) : null;
    var monthly = amount && amount >= 450000 ? Math.round(amount * 0.0066) : null;

    if (f.paymentDeadline) {
      clocks.push(statedClock('pay', 'pay', {
        title: B('납부기한', 'Payment due'),
        tagline: B('고지서에 적힌 날짜', 'date on the bill'),
        statuteId: 'lsta55',
        amount: amount,
        explain: B('고지서에 적힌 납부기한입니다. 이 날까지 납부하면 가산세가 없습니다. 납부는 전국 금융기관, 위택스, 지로 등에서 할 수 있습니다.',
          'The due date printed on the bill. Pay by this day and no late penalty applies. Payment at banks, Wetax or Giro.'),
        ifMissed: amount
          ? B('납부기한이 지나면 3% 납부지연가산세(' + won(pct3) + ')가 붙고, ' + (amount >= 450000 ? '세액이 45만원 이상이므로 매월 0.66%(' + won(monthly) + '/월, 최대 60개월)가 더해집니다' : '세액이 45만원 미만이라 매월 가산은 붙지 않습니다') + '. 독촉 후에도 내지 않으면 재산 압류 등 체납처분으로 이어집니다(지방세기본법 제55조).',
            'After the due date a 3% late-payment penalty (' + won(pct3) + ') is added' + (amount >= 450000 ? ', and since the tax is ₩450,000 or more a further 0.66% per month (' + won(monthly) + '/month, up to 60 months)' : '; under ₩450,000 no monthly penalty is added') + '. Unpaid bills can lead to seizure of property after a demand (art. 55).')
          : B('납부기한이 지나면 3% 납부지연가산세가 붙고, 세액이 45만원 이상이면 매월 0.66%가 더해집니다(최대 60개월). 독촉 후에도 내지 않으면 체납처분으로 이어집니다.',
            'After the due date a 3% late penalty is added; from ₩450,000 a further 0.66% per month (up to 60 months). Unpaid bills can lead to seizure after a demand.'),
        severity: 'primary', hero: true,
      }, f.paymentDeadline));
    }

    var objection = periodClock('objection', 'appeal', {
      title: B('이의신청', 'File an objection'),
      tagline: B('처분을 안 날부터 90일', '90 days from learning of it'),
      statuteId: 'lsta90',
      explain: B('「지방세기본법」 제90조: 처분이 있은 것을 안 날(통지를 받았을 때에는 통지를 받은 날)부터 90일 이내에 불복 사유를 적어 해당 지방자치단체의 장에게 이의신청을 합니다. 이의신청을 거치지 않고 조세심판원에 바로 심판청구(90일)를 할 수도 있습니다(제91조③).',
        'Framework Act on Local Taxes art. 90: within 90 days of learning of the disposition (or receiving the notice) file an objection stating the grounds with the head of the local government. You may also skip it and go straight to the Tax Tribunal within 90 days (art. 91(3)).'),
      ifMissed: B('90일이 지나면 이의신청은 받아들여지지 않습니다(각하). 납부기한은 별개로 지키셔야 합니다 — 불복이 납부기한을 늘려 주지는 않습니다.',
        'After 90 days an objection is dismissed. The payment deadline runs separately — disputing does not pause it.'),
      severity: f.paymentDeadline ? 'secondary' : 'primary',
      hero: !f.paymentDeadline,
    }, f.received, 90);
    clocks.push(objection);

    return {
      clocks: clocks,
      notes: [
        B('이의신청을 해도 납부기한은 그대로입니다. 기한 안에 내지 않으면 가산세가 붙을 수 있으니, 환급 가능성을 따져 납부 여부를 정하세요.',
          'An objection does not pause the payment deadline; late payment can still cost a penalty. Weigh the chance of a refund before deciding to wait.'),
        B('이의신청 결과에 불복하면 결정 통지를 받은 날부터 90일 이내에 조세심판원에 심판청구를 할 수 있습니다(제91조①).',
          'If the objection fails, a request to the Tax Tribunal can be filed within 90 days of the decision (art. 91(1)).'),
      ],
      paths: [
        { tone: 'pay', title: B('납부', 'Pay'), when: B('납부기한까지', 'by the due date'), body: B('납부하면 가산세 없이 끝납니다. 납부기한을 넘기면 3% + 매월 가산이 붙습니다.', 'Paying by the due date ends it with no penalty. Late payment adds 3% and a monthly penalty.') },
        { tone: 'appeal', title: B('이의신청', 'Object'), when: B('90일 이내', 'within 90 days'), body: B('세액이 잘못됐다고 보면 이의신청을 합니다. 다만 이의신청이 납부기한을 미뤄 주지는 않습니다.', 'If the tax is wrong, file an objection. It does not extend the payment deadline.') },
        { tone: 'miss', title: B('아무것도 하지 않으면', 'If you do nothing'), when: B('기한 경과 후', 'after the due date'), body: B('3% 납부지연가산세와 매월 가산이 붙고, 독촉 후 재산 압류 등 체납처분으로 이어집니다.', 'A 3% penalty and monthly additions accrue, and after a demand unpaid tax can lead to seizure.') },
      ],
      checklist: [
        B('납부기한을 확인하고 납부 일정을 잡았습니다.', 'I confirmed the due date and set a payment plan.'),
        B('이의신청 기한(90일)을 확인했습니다.', 'I confirmed the 90-day objection deadline.'),
        B('납부기한 안에 내면 가산세가 없다는 점을 확인했습니다.', 'I understand there is no penalty if paid by the due date.'),
        B('납부가 어려우면 징수유예·분납을 지자체에 문의했습니다.', 'If paying is hard, I asked the local government about deferral or instalments.'),
        B('이의신청서에는 이의신청인·대상 처분·취지·이유를 적었습니다.', 'The objection states who is filing, the disposition, what is sought and why.'),
        B('결과에 불복하면 결정 통지 후 90일 안에 심판청구를 할 수 있다는 점을 확인했습니다.', 'I understand a Tax Tribunal request is possible within 90 days of the decision.'),
      ],
      heroId: f.paymentDeadline ? 'pay' : 'objection',
      letterType: 'local_tax',
    };
  }

  function buildNationalTax(f) {
    var clocks = [], amount = f.amount;

    if (f.paymentDeadline) {
      clocks.push(statedClock('pay', 'pay', {
        title: B('납부기한', 'Payment due'),
        tagline: B('고지서에 적힌 날짜', 'date on the bill'),
        statuteId: null,
        amount: amount,
        explain: B('납세고지서에 적힌 납부기한입니다. 기한 안에 내면 가산세 없이 끝납니다.',
          'The due date printed on the tax bill. Pay by this day and no late penalty applies.'),
        ifMissed: B('납부기한이 지나면 납부지연가산세가 붙고, 독촉·체납처분(재산 압류 등)으로 이어질 수 있습니다(국세기본법).',
          'After the due date a late-payment penalty accrues, and the tax can be collected by demand and seizure (Framework Act on National Taxes).'),
        severity: 'primary', hero: true,
      }, f.paymentDeadline));
    }

    var objection = periodClock('objection', 'appeal', {
      title: B('이의신청', 'File an objection'),
      tagline: B('처분을 안 날부터 90일', '90 days from learning of it'),
      statuteId: 'nta66',
      explain: B('「국세기본법」 제66조⑥과 제61조①: 처분이 있음을 안 날(통지를 받았을 때에는 받은 날)부터 90일 이내에 이의신청을 합니다. 이의신청은 결정기간이 30일(항변하면 60일)로 짧아, 세무서 단계에서 바로 고칠 수 있는 사안에 맞습니다.',
        'Framework Act on National Taxes art. 66(6) and 61(1): file an objection within 90 days of learning of the disposition (or receiving the notice). The agency decides in 30 days (60 if you respond), so it suits matters the tax office can fix directly.'),
      ifMissed: B('90일이 지나면 이의신청은 각하됩니다. 이의신청 없이 바로 심사청구·심판청구(둘 다 90일)를 할 수도 있으니, 기한이 임박했다면 그쪽으로 가세요.',
        'After 90 days an objection is dismissed. You may instead go straight to a review or Tax Tribunal request (both 90 days) — if time is short, go there.'),
      severity: f.paymentDeadline ? 'secondary' : 'primary',
      hero: !f.paymentDeadline,
    }, f.received, 90);
    clocks.push(objection);

    return {
      clocks: clocks,
      notes: [
        B('이의신청을 거치지 않고 바로 심사청구(국세청)나 심판청구(조세심판원)를 할 수 있습니다. 둘 중 하나만 고르세요(국세기본법 제55조③).',
          'You may skip the objection and go directly to a review (National Tax Service) or a request to the Tax Tribunal. Pick only one (art. 55(3)).'),
        B('이의신청·심사청구·심판청구 모두 처분을 안 날부터 90일 안에 내야 합니다. 이의신청을 거쳤다면 결정 통지를 받은 날부터 다시 90일입니다.',
          'Objection, review and Tribunal request must all be filed within 90 days of learning of the disposition; after an objection, 90 days from the decision notice.'),
      ],
      paths: [
        { tone: 'pay', title: B('납부', 'Pay'), when: B('납부기한까지', 'by the due date'), body: B('기한 안에 내면 가산세 없이 끝납니다.', 'Pay by the due date and no late penalty applies.') },
        { tone: 'appeal', title: B('이의신청', 'Object'), when: B('90일 이내', 'within 90 days'), body: B('세무서장(지방국세청장)에게 90일 안에 냅니다. 결정이 30일(항변 시 60일)로 빨라 세무서에서 바로 고칠 수 있는 사안에 맞습니다.', 'File with the tax office within 90 days; the decision comes in 30 days (60 with a reply) — good for things the office can fix.') },
        { tone: 'appeal', title: B('심사청구 · 심판청구', 'Review or Tax Tribunal'), when: B('90일 이내', 'within 90 days'), body: B('이의신청 없이 바로 갈 수 있습니다. 법령 해석이 쟁점이거나 소송까지 갈 사안에 맞습니다.', 'Available without an objection. Suited to questions of law or cases heading to court.') },
      ],
      checklist: [
        B('납부기한을 확인했습니다.', 'I confirmed the due date.'),
        B('처분을 안 날(통지 받은 날)을 확인했습니다.', 'I confirmed the day I learned of the disposition (or received the notice).'),
        B('이의신청 90일 기한을 확인했습니다.', 'I confirmed the 90-day objection deadline.'),
        B('납세고지서와 송달 기록(봉투·택배 영수증)을 보관했습니다.', 'I kept the tax bill and delivery record (envelope, courier slip).'),
        B('이의신청을 거치지 않고 심사청구·심판청구로 바로 갈 수 있다는 점을 확인했습니다.', 'I know I can go straight to a review or Tribunal request without an objection.'),
      ],
      heroId: f.paymentDeadline ? 'pay' : 'objection',
      letterType: 'national_tax',
    };
  }

  function buildAdminDisposition(f) {
    var clocks = [];
    var issue = f.issueDate || f.received;

    var a90 = periodClock('appeal90', 'appeal', {
      title: B('행정심판 청구', 'File an administrative appeal'),
      tagline: B('처분을 안 날부터 90일', '90 days from learning of it'),
      statuteId: 'apa27',
      explain: B('「행정심판법」 제27조①: 처분이 있음을 알게 된 날부터 90일 이내에 행정심판을 청구합니다. 처분이 있었던 날부터 180일이 지나면 청구할 수 없습니다(제27조③).',
        'Administrative Appeals Act art. 27(1): file within 90 days of learning of the disposition. No appeal after 180 days from the disposition (art. 27(3)).'),
      ifMissed: B('90일이 지나면 원칙적으로 행정심판을 청구할 수 없습니다(불변기간). 다만 처분이 있었던 날부터 180일이 지나지 않았고 정당한 사유가 있다면 다툴 여지가 있으니 전문가에게 확인하세요.',
        'After 90 days an appeal is generally barred (a fixed period). If 180 days have not passed since the disposition and there is just cause, ask a professional.'),
      severity: 'primary', hero: true,
    }, f.received, 90);
    clocks.push(a90);

    if (issue) {
      var capISO = T.addDays(issue, 180);
      clocks.push(statedClock('appealCap', 'cap', {
        title: B('행정심판 절대 상한', 'Appeal cap: 180 days'),
        tagline: B('처분일부터 180일', '180 days from the disposition'),
        statuteId: 'apa27',
        explain: B('처분이 있었던 날부터 180일이 지나면 행정심판을 청구하지 못합니다(행정심판법 제27조③). 처분일을 ' + issue + '로 계산했습니다.',
          'No administrative appeal after 180 days from the disposition (art. 27(3)). Counted from the disposition date, ' + issue + '.'),
        ifMissed: B('이 날이 지나면 원칙적으로 행정심판을 청구할 수 없습니다.', 'After this date an appeal is barred in principle.'),
        severity: 'cap',
      }, capISO));
    }

    var l90 = periodClock('lawsuit90', 'appeal', {
      title: B('행정소송 (취소소송)', 'File a court suit'),
      tagline: B('처분을 안 날부터 90일', '90 days from learning of it'),
      statuteId: 'aca20',
      explain: B('「행정소송법」 제20조①: 취소소송은 처분이 있음을 안 날부터 90일 이내에 제기합니다. 행정심판을 거치지 않고 바로 낼 수도 있고, 처분이 있은 날부터 1년이 지나면 제기할 수 없습니다(제20조②).',
        'Administrative Litigation Act art. 20(1): file within 90 days of learning of the disposition. You may sue without an administrative appeal; no suit after one year from the disposition (art. 20(2)).'),
      ifMissed: B('90일이 지나면 원칙적으로 소를 제기할 수 없습니다.', 'After 90 days a suit is generally barred.'),
      severity: 'secondary',
    }, f.received, 90);
    clocks.push(l90);

    return {
      clocks: clocks,
      notes: [
        B('행정심판이나 행정소송을 청구하면서 그 집행을 멈춰 달라는 집행정지 신청을 함께 할 수 있습니다. 처분 때문에 곧 손해가 생긴다면(예: 영업정지가 시작된다면) 함께 검토하세요.',
          'You can ask for the disposition to be suspended (집행정지) while an appeal or suit is pending. If the order will hurt you soon — e.g. a suspension starts next week — consider asking for it.'),
        B('행정심판과 행정소송 중 어느 쪽을 먼저 할지, 그리고 처분에 어떤 하자가 있는지는 사안마다 달라요. 금액이나 권리 손실이 크다면 전문가 상담을 권합니다.',
          'Whether to appeal or sue first, and what is wrong with the disposition, depends on the case. For a large loss, consult a professional.'),
      ],
      paths: [
        { tone: 'appeal', title: B('행정심판', 'Administrative appeal'), when: B('90일 이내 · 상한 180일', 'within 90 days · cap 180'), body: B('행정심판위원회(중앙행정심판위원회 또는 시·도)에 청구합니다. 비용이 적고 절차가 짧습니다. 집행정지 신청을 함께 할 수 있습니다.', 'File with the appeals commission (central or provincial). Cheap and quicker; you can ask to suspend the order.') },
        { tone: 'appeal', title: B('행정소송', 'Court suit'), when: B('90일 이내 · 상한 1년', 'within 90 days · cap 1 year'), body: B('행정심판을 거치지 않고 바로 법원에 낼 수 있습니다. 다툼이 길어질 수 있습니다.', 'You can go straight to court without an administrative appeal. It takes longer.') },
        { tone: 'miss', title: B('아무것도 하지 않으면', 'If you do nothing'), when: B('기한 경과 후', 'after the deadline'), body: B('처분이 그대로 확정되어 다툴 수 없게 됩니다.', 'The order stands and cannot be challenged.') },
      ],
      checklist: [
        B('처분 통지일(또는 처분일)과 내가 알게 된 날을 확인했습니다.', 'I confirmed the disposition date (or notice date) and when I learned of it.'),
        B('행정심판 90일 기한과 180일 상한을 확인했습니다.', 'I confirmed the 90-day appeal deadline and the 180-day cap.'),
        B('행정소송 90일 기한과 1년 상한을 확인했습니다.', 'I confirmed the 90-day suit deadline and the one-year cap.'),
        B('집행정지가 필요한지 검토했습니다.', 'I considered whether to ask for suspension of the order.'),
        B('처분의 하자를 뒷받침할 증거자료를 모았습니다.', 'I gathered evidence showing what is wrong with the order.'),
      ],
      heroId: 'appeal90',
      letterType: 'admin_appeal',
    };
  }

  function buildInfoDenial(f) {
    var clocks = [];

    clocks.push(periodClock('objection', 'appeal', {
      title: B('이의신청', 'File an objection'),
      tagline: B('결정 통지를 받은 날부터 30일', '30 days from the decision notice'),
      statuteId: 'ipa18',
      explain: B('「공공기관의 정보공개에 관한 법률」 제18조①: 비공개·부분공개 결정 통지를 받은 날부터 30일 이내에 해당 공공기관에 문서로 이의신청을 할 수 있습니다. 공공기관은 이의신청을 받으면 7일 이내에 결정해야 합니다(제18조③).',
        'Official Information Disclosure Act art. 18(1): within 30 days of receiving a non-disclosure or partial-disclosure decision you can file a written objection with the institution. It must decide within 7 days (art. 18(3)).'),
      ifMissed: B('30일이 지나면 이의신청은 받아들여지지 않습니다. 이의신청 없이도 행정심판(90일)을 청구할 수 있으니 그 길로 가야 합니다.',
        'After 30 days an objection is not accepted. You can still file an administrative appeal within 90 days instead.'),
      severity: 'primary', hero: true,
    }, f.received, 30));

    clocks.push(periodClock('appeal', 'appeal', {
      title: B('행정심판 (이의신청 없이)', 'Administrative appeal (no objection needed)'),
      tagline: B('결정을 안 날부터 90일', '90 days from learning of it'),
      statuteId: 'apa27',
      explain: B('「정보공개법」 제19조②: 이의신청 절차를 거치지 않고 바로 행정심판을 청구할 수 있습니다. 기간은 「행정심판법」 제27조에 따라 처분이 있음을 알게 된 날부터 90일, 처분일부터 180일이 상한입니다.',
        'Act art. 19(2): you may file an administrative appeal without filing an objection first. Under Administrative Appeals Act art. 27 the limit is 90 days from learning of the decision and 180 days from the decision.'),
      ifMissed: B('90일이 지나면 행정심판은 각하됩니다.', 'After 90 days the appeal is dismissed.'),
      severity: 'secondary',
    }, f.received, 90));

    return {
      clocks: clocks,
      notes: [
        B('이의신청과 행정심판은 둘 중 하나를 고르면 됩니다. 이의신청은 30일로 짧고, 행정심판은 90일입니다. 행정심판은 이의신청을 거치지 않아도 됩니다(제19조②).',
          'Pick one: an objection (30 days) or an administrative appeal (90 days). The appeal does not require an objection first (art. 19(2)).'),
        B('비공개 결정이 「정보공개법」 제9조의 비공개 사유에 실제로 해당하는지, 그리고 공익상 공개가 필요하다는 사정이 있는지 확인해 보세요.',
          'Check whether the decision really fits a non-disclosure ground in art. 9 of the Act, and whether the public interest favours disclosure.'),
      ],
      paths: [
        { tone: 'appeal', title: B('이의신청', 'Object'), when: B('30일 이내', 'within 30 days'), body: B('결정을 한 그 공공기관에 문서로 이의신청합니다. 기관이 7일 안에 다시 결정합니다.', 'File a written objection with the same institution; it decides again within 7 days.') },
        { tone: 'appeal', title: B('행정심판', 'Administrative appeal'), when: B('90일 이내', 'within 90 days'), body: B('이의신청 없이 바로 행정심판을 청구할 수 있습니다. 이의신청 결과에 불복해도 행정심판으로 갈 수 있습니다.', 'Go straight to an administrative appeal. You can also appeal after an objection fails.') },
        { tone: 'miss', title: B('아무것도 하지 않으면', 'If you do nothing'), when: B('기한 경과 후', 'after the deadlines'), body: B('30일이 지나면 이의신청은 끝나고, 90일이 지나면 행정심판도 할 수 없습니다.', 'After 30 days an objection is too late; after 90 days an appeal is too late as well.') },
      ],
      checklist: [
        B('결정 통지를 받은 날을 확인했습니다.', 'I confirmed the day I received the decision notice.'),
        B('30일 이내에 이의신청을 할 수 있다는 점을 확인했습니다.', 'I confirmed I can object within 30 days.'),
        B('이의신청서에 청구 정보·결정 내용·취지·이유를 적었습니다.', 'The objection states the requested information, the decision, what is sought and why.'),
        B('이의신청 없이도 행정심판(90일)을 청구할 수 있다는 점을 확인했습니다.', 'I know I can file an administrative appeal (90 days) without an objection.'),
        B('비공개 사유(제9조)에 해당하는지, 공익상 공개가 필요한지 검토했습니다.', 'I checked whether a non-disclosure ground (art. 9) really applies and whether disclosure is in the public interest.'),
      ],
      heroId: 'objection',
      letterType: 'info_objection',
    };
  }

  function buildUnknown(f) {
    var clocks = [];
    if (f.received) {
      clocks.push(periodClock('appeal90', 'appeal', {
        title: B('행정심판 (가장 흔한 기한)', 'Administrative appeal (the usual clock)'),
        tagline: B('처분을 안 날부터 90일', '90 days from learning of it'),
        statuteId: 'apa27',
        explain: B('문서 종류를 알아보지 못해서, 행정처분에 통상 적용되는 행정심판 기간(처분이 있음을 알게 된 날부터 90일, 처분일부터 180일 상한)을 보여드립니다. 문서에 적힌 안내 문구와 유형을 꼭 확인하세요.',
          'The type was not recognised, so this shows the usual administrative-appeal clock (90 days from learning of it, 180-day cap). Check the guidance printed on the document and pick a type.'),
        ifMissed: B('이 기한이 지나면 다투기 어려울 수 있습니다.', 'After this date it may be too late to challenge.'),
        severity: 'primary', hero: true,
      }, f.received, 90));
    }
    return {
      clocks: clocks,
      notes: [B('문서 종류를 알아보지 못했어요. 위의 "문서 유형"에서 직접 고르면 그 유형의 기한과 대응을 보여드립니다.', "The notice type wasn't recognised. Choose it in the type menu above to see its real deadlines and options.")],
      paths: [],
      checklist: [
        B('문서에 적힌 "의견을 제출하시오", "이의제기" 같은 안내 문구를 확인했습니다.', 'I read the guidance printed on the document (e.g. submit an opinion, file an objection).'),
        B('문서를 받은 날과 문서에 적힌 날짜를 확인했습니다.', 'I confirmed the date I received it and the dates printed on it.'),
        B('담당 기관에 전화해 기한과 절차를 물어봤습니다.', 'I called the issuing office to ask about the deadline and procedure.'),
      ],
      heroId: 'appeal90',
      letterType: null,
    };
  }

  var BUILDERS = {
    fine_imposed: buildFineImposed,
    fine_pre: buildFinePre,
    fine_traffic: buildFineTraffic,
    local_tax: buildLocalTax,
    national_tax: buildNationalTax,
    admin_disposition: buildAdminDisposition,
    info_denial: buildInfoDenial,
    unknown: buildUnknown,
  };

  /* Build the complete analysis model for a parsed notice. */
  function buildAnalysis(typeId, facts, receivedISO) {
    var type = TYPES[typeId] || TYPES.unknown;
    var f = {};
    Object.keys(facts || {}).forEach(function (k) { f[k] = facts[k]; });
    // receipt day: what the user set, else what the notice states, else the notice's own date
    f.received = receivedISO || facts.receivedDate || facts.issueDate || null;
    var built = (BUILDERS[typeId] || BUILDERS.unknown)(f);

    // statutes used anywhere in this type
    var ids = [];
    built.clocks.forEach(function (c) { if (c.statuteId && ids.indexOf(c.statuteId) < 0) ids.push(c.statuteId); });
    (type.extraStatutes || []).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });

    return {
      typeId: typeId,
      type: type,
      facts: f,
      received: f.received,
      clocks: built.clocks,
      notes: built.notes || [],
      paths: built.paths || [],
      checklist: built.checklist || [],
      heroId: built.heroId || (built.clocks[0] && built.clocks[0].id) || null,
      letterType: built.letterType || type.letterType || null,
      statuteIds: ids,
    };
  }

  R.TYPES = TYPES;
  R.STATUTES = STATUTES;
  R.buildAnalysis = buildAnalysis;
  R.TYPE_ORDER = ['fine_imposed', 'fine_pre', 'fine_traffic', 'local_tax', 'national_tax', 'admin_disposition', 'info_denial', 'unknown'];
})();
