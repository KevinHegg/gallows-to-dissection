/* Death certificates shown on the site. Written by hand, not generated.
   Each entry points to two images in img/certs/: the whole certificate (file + ".jpg")
   and a close crop of the burial and undertaker lines (file + "-line.jpg").
   key: true marks the six shown first.
   kind: "sent" (to the Anatomical Board), "buried" (claimed and buried) or "stored" (after 1948).
   lines: [label on the form, what is written there, how it was entered].
   To add one: put the two images in img/certs/, add an entry here in date order. */
window.GTD_CERTS = [
  {
    file: '1912-06-14-ferby', key: true, eid: 'anat-19120614-51041-02', name: 'John Ferby', date: '1912-06-14', kind: 'sent', w: [857, 177],
    form: 'Health Department, City of Richmond',
    lines: [['19. Place of burial or removal', 'Antomical Board', 'handwritten'], ['Date of burial', 'June 15, 1912', 'handwritten'], ['20. Undertaker', 'Bliley Co', 'handwritten']],
    note: 'The earliest certificate in the research files that names the Board. Ferby was 20, a livery stable hand born in North Carolina. The records list him as John Furby.'
  },
  {
    file: '1912-06-21-nixon', eid: 'anat-19120621-51550-01', name: 'Clarence Nixon', date: '1912-06-21', kind: 'buried', w: [1300, 321],
    form: 'Health Department, City of Richmond',
    lines: [['19. Place of burial or removal', 'Portsmouth, Va.', 'handwritten'], ['Date of burial', '6/21/1912', 'handwritten'], ['20. Undertaker', 'A. Hayes, North 2nd Street', 'handwritten']],
    note: 'One week after Ferby, a body that was claimed. A different undertaker sends Nixon home to Portsmouth the day he dies.'
  },
  {
    file: '1912-11-08-peyton', eid: 'anat-19121108-51099-01', name: 'Herbert Peyton', date: '1912-11-08', kind: 'sent', w: [1300, 335],
    form: 'Health Department, City of Richmond',
    lines: [['19. Place of burial or removal', 'Antomical Board', 'handwritten'], ['Date of burial', 'Nov. 9, 1912', 'handwritten'], ['20. Undertaker', 'Bliley Co', 'handwritten']],
    note: 'Peyton was 20, a laborer from King George County.'
  },
  {
    file: '1913-05-16-wright', eid: 'anat-19130516-51011-01', name: 'Alfred Wright', date: '1913-05-16', kind: 'sent', w: [1300, 322],
    form: 'Health Department, City of Richmond',
    lines: [['19. Place of burial or removal', 'Antomical Board', 'handwritten'], ['Date of burial', '5/16/1913', 'handwritten'], ['20. Undertaker', 'The J. W. Bliley Co, City', 'handwritten']],
    note: 'Age given as \u201cabout 21.\u201d Date of birth, father\u2019s birthplace and mother\u2019s birthplace: unknown.'
  },
  {
    file: '1913-06-27-goggins', eid: 'anat-19130627-51019-01', name: 'Owen Goggins', date: '1913-06-27', kind: 'sent', w: [1300, 334],
    form: 'Health Department, City of Richmond',
    lines: [['19. Place of burial or removal', 'Antomical Board', 'handwritten'], ['Date of burial', '6/27/1913', 'handwritten'], ['20. Undertaker', 'J. W. Bliley Co, City', 'handwritten']],
    note: 'A farmer from Bedford County, executed for attempted rape. The informant is entered as \u201cVa. Penitentiary.\u201d'
  },
  {
    file: '1913-12-05-archer', eid: 'anat-19131205-51810-01', name: 'Lee Archer', date: '1913-12-05', kind: 'sent', w: [1300, 365],
    form: 'Commonwealth of Virginia, State Board of Health',
    lines: [['19. Place of burial or removal', 'Antomical Board', 'handwritten'], ['Written beneath', 'Charlottesville, Va.', 'handwritten'], ['Date of burial', '12-6-1913', 'handwritten'], ['20. Undertaker', 'J. W. Bliley Co, City', 'handwritten']],
    note: 'Someone has added \u201cCharlottesville, Va.\u201d under the Board\u2019s name: the University of Virginia.'
  },
  {
    file: '1915-01-08-neal', eid: 'anat-19150108-51101-01', name: 'Arthur Neal', date: '1915-01-08', kind: 'sent', w: [1300, 359],
    form: 'Commonwealth of Virginia, State Board of Health',
    lines: [['19. Place of burial or removal', 'Antomical Board', 'handwritten'], ['20. Undertaker', 'The J. W. Bliley Co, City', 'handwritten']],
    note: 'Neal was 19, a farm laborer from King William County. The rest of the form is typed. The burial line is filled in by hand.'
  },
  {
    file: '1915-05-21-sydnor', eid: 'anat-19150521-51083-01', name: 'Skipwith Snydor', date: '1915-05-21', kind: 'sent', w: [1300, 360],
    form: 'Commonwealth of Virginia, State Board of Health',
    lines: [['19. Place of burial or removal', 'Antomical Board', 'handwritten'], ['Date of burial', 'May 21, 1915', 'handwritten'], ['20. Undertaker', 'Bliley Co, City', 'handwritten']],
    note: 'Married, 25, a laborer from Halifax County. His wife is not named on the form.'
  },
  {
    file: '1916-03-15-ellis', eid: 'anat-19160315-51710-01', name: 'Percy Ellis', date: '1916-03-15', kind: 'sent', w: [1300, 368],
    form: 'Commonwealth of Virginia, State Board of Health',
    lines: [['7. Age', 'Sixteen', 'typed'], ['19. Place of burial or removal', 'Antomical Board', 'handwritten'], ['Date of burial', 'March 15, 1916', 'handwritten'], ['20. Undertaker', 'The J. W. Bliley Co, City', 'handwritten']],
    note: 'A chauffeur from Norfolk, sixteen years old. No one signed as informant.'
  },
  {
    file: '1916-10-02-harris', eid: 'anat-19161002-51029-01', name: 'Mency Harris', date: '1916-10-02', kind: 'sent', w: [1300, 367],
    form: 'Commonwealth of Virginia, State Board of Health',
    lines: [['19. Place of burial or removal', 'Antomical Board', 'handwritten'], ['Date of burial', 'Oct. 2, 1916', 'handwritten'], ['20. Undertaker', 'The J. W. Bliley Co, City', 'handwritten']],
    note: 'Twenty years old, from Buckingham County. The records list him as Minzer Harris.'
  },
  {
    file: '1925-03-12-dandridge', eid: 'anat-19250312-51087-01', name: 'Prince Danridge', date: '1925-03-12', kind: 'sent', w: [1300, 319],
    form: 'Commonwealth of Virginia, Bureau of Vital Statistics',
    lines: [['19. Place of burial, cremation, or removal', 'Antomical Board', 'handwritten'], ['Date of burial', '3/12/25', 'handwritten'], ['20. Undertaker', 'Jos. W. Bliley Co. Inc., Richmond, Va.', 'handwritten']],
    note: 'A widower of 33 from Henrico County. The records list him as Prince Dandridge.'
  },
  {
    file: '1937-12-31-winzor', key: true, eid: 'anat-19371231-51107-01', name: 'John Winzor', date: '1937-12-31', kind: 'buried', w: [1300, 293],
    form: 'Commonwealth of Virginia, Department of Health',
    lines: [['18. Burial, cremation, or removal: place', '\u201cM.C.V.\u201d struck out; \u201cLeesburg, Va.\u201d written above', 'handwritten'], ['19. Undertaker', '\u201cM.C.V.\u201d struck out; \u201cJ. W. Bliley Co. Inc.\u201d written in', 'handwritten']],
    note: 'The form was first filled in for the Medical College of Virginia. Then both entries were crossed out and Winzor, 22 and married, went home to Loudoun County. The default was the college.'
  },
  {
    file: '1943-03-19-mooring', key: true, eid: 'anat-19430319-51710-01', name: 'James Mooring Jr.', date: '1943-03-19', kind: 'sent', w: [792, 316],
    form: 'Commonwealth of Virginia, Department of Health',
    lines: [['17(a). Burial, cremation, or removal?', 'removal', 'handwritten'], ['17(b). Place', 'left blank', ''], ['18(a). Signature of funeral director', 'State Anatomical Board', 'rubber stamp'], ['18(b). Address', 'State Anatomical Board', 'rubber stamp']],
    note: 'Where a funeral director signs, the Board is stamped. Where the address goes, it is stamped again. Someone at the penitentiary filled in these lines often enough to have a stamp made.'
  },
  {
    file: '1943-10-15-farris', key: true, eid: 'anat-19431015-51760-01', name: 'Harry Edward Farris', date: '1943-10-15', kind: 'buried', w: [1300, 504],
    form: 'Commonwealth of Virginia, Department of Health',
    lines: [['5. Color or race', 'W', 'handwritten'], ['17(a). Burial, cremation, or removal?', 'removal', 'handwritten'], ['17(b). Place', 'Forest Lawn (reading uncertain), Oct. 16, 1943', 'handwritten'], ['18(a). Signature of funeral director', 'Jos. W. Bliley Co., Richmond, Va.', 'handwritten']],
    note: 'Seven months after Mooring, the same form and the same funeral home. Farris, a white man from Missouri, goes to a cemetery.'
  },
  {
    file: '1946-05-20-harrison', eid: 'anat-19460520-51161-01', name: 'Thomas Edward Harrison', date: '1946-05-20', kind: 'buried', w: [1300, 445],
    form: 'Commonwealth of Virginia, Department of Health',
    lines: [['5. Color or race', 'W', 'typed'], ['17(a). Burial, cremation, or removal?', 'Removal', 'typed'], ['17(b). Place', 'Roanoke, May 20, 1946', 'handwritten'], ['18(a). Signature of funeral director', 'J. E. White, Roanoke, Va.', 'handwritten']],
    note: 'Nineteen years old, white, from Salem. A Roanoke undertaker signs for him on the day he dies.'
  },
  {
    file: '1948-10-29-james', key: true, eid: 'anat-19481029-51710-01', name: 'Johnnie Edward James', date: '1948-10-29', kind: 'sent', w: [783, 289],
    form: 'Commonwealth of Virginia, Department of Health',
    lines: [['17(a). Burial, cremation, or removal?', 'removal', 'typed'], ['17(b). Place', 'M.C. Va.', 'handwritten'], ['18(a). Signature of funeral director', 'St. Anatomical Board', 'handwritten'], ['18(b). Address', '12th & Clay Sts.', 'handwritten']],
    note: 'The last certificate that names the Board and a medical school, written four months after the Board was abolished. Twelfth and Clay is the Medical College of Virginia. James was a janitor, married, 30 years old.'
  },
  {
    file: '1955-07-14-russell', eid: 'anat-19550714-51163-01', name: 'Alonzo W. Russell', date: '1955-07-14', kind: 'stored', w: [1300, 165],
    form: 'Commonwealth of Virginia, Department of Health',
    lines: [['24a. Burial, cremation, removal (specify)', 'Stored', 'handwritten'], ['24b. Date', '7-20-55', 'handwritten'], ['24c. Name of cemetery or crematory', 'St. Anat. Bd.', 'handwritten'], ['25. Funeral director\u2019s signature', 'left blank', '']],
    note: 'Seven years after abolition the Board\u2019s name is still on the form, on the line for a cemetery. The informant is \u201cPenitentiary files.\u201d'
  },
  {
    file: '1958-04-18-mccray', key: true, eid: 'anat-19580418-51033-01', name: 'Jeramiah McCray', date: '1958-04-18', kind: 'stored', w: [1300, 153],
    form: 'Commonwealth of Virginia, Department of Health',
    lines: [['23a. Burial, cremation, removal (specify)', 'STORED', 'rubber stamp'], ['23b. Date', 'APR 21 1958', 'date stamp'], ['23c. Name of cemetery or crematory', 'STATE ANATOMICAL DIVISION', 'rubber stamp'], ['24. Funeral director\u2019s signature', 'STATE ANATOMICAL DIVISION, RICHMOND, VIRGINIA', 'rubber stamp']],
    note: 'By 1958 every word on the burial line is a stamp, \u201cSTORED\u201d included. McCray was 24, born in Georgia. Father: unknown. The records list him as Jeremiah McGray.'
  },
  {
    file: '1959-03-27-brown', eid: 'anat-19590424-51033-01', name: 'William Brown', date: '1959-03-27', kind: 'stored', w: [1300, 196],
    form: 'Commonwealth of Virginia, Department of Health',
    lines: [['23a. Burial, cremation, removal (specify)', 'Storage', 'handwritten'], ['23b. Date', 'MAR 27 1959', 'date stamp'], ['23c. Name of cemetery or crematory', 'STATE ANATOMICAL DIVISION', 'rubber stamp'], ['24. Funeral director\u2019s signature', 'STATE ANATOMICAL DIVISION, RICHMOND, VIRGINIA', 'rubber stamp']],
    note: 'A new name and a new stamp, in capitals. Residence: unknown. Husband or wife: unknown. The certificate is dated March 27, 1959; the Espy file gives April 24.'
  },
  {
    file: '1961-02-17-bunch', eid: 'anat-19610217-51700-01', name: 'Linwood Bunch', date: '1961-02-17', kind: 'buried', w: [1300, 181],
    form: 'Commonwealth of Virginia, Department of Health',
    lines: [['15. Name of husband or wife', 'Myrtle Bunch', 'typed'], ['23a. Burial, cremation, removal (specify)', 'Burial', 'handwritten'], ['23c. Name of cemetery or crematory', 'Pleasant Shade, Hampton, Va.', 'handwritten'], ['24. Funeral director\u2019s signature', 'a Newport News funeral home', 'handwritten']],
    note: 'Three weeks before Lucas. Bunch had a wife and a home address in Newport News, and he was buried in Hampton. The records list him as Linwood Burch.'
  },
  {
    file: '1961-03-10-lucas', eid: 'anat-19610310-51770-01', name: 'Grover Earl Lucas', date: '1961-03-10', kind: 'stored', w: [1300, 180],
    form: 'Commonwealth of Virginia, Department of Health',
    lines: [['6. Color or race', 'White', 'typed'], ['23a. Burial, cremation, removal (specify)', 'Storage', 'handwritten'], ['23c. Name of cemetery or crematory', 'STATE ANATOMICAL DIVISION', 'rubber stamp'], ['24. Funeral director\u2019s signature', 'STATE ANATOMICAL DIVISION, RICHMOND, VIRGINIA', 'rubber stamp']],
    note: 'By 1961 the stamp falls on a white man too: a widower from West Virginia with no one to claim him.'
  }
];
