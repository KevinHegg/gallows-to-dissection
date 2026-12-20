/* Case files: single cases, one sheet per screen.
   The words of each file are written here, in FILES. Facts on a cover, clippings and transcriptions
   are read from data/site-data.js by ID, so they follow the comprehensive master.
   Every quotation must be copied from the page it cites. See README, "Case files". */
(function () {
  'use strict';
  var D = window.GTD_DATA || { executions: [], articles: [] };
  var CUTOFF = 1948;
  var exById = {}, artById = {};
  D.executions.forEach(function (e) { exById[e.id] = e; });
  D.articles.forEach(function (a) { artById[a.id] = a; });

  var PLANET = 'Richmond Planet, August 28, 1897, page 1';
  var HEGG = 'Kevin Hegg, \u201cUneven Justice\u201d';

  var FILES = [
    {
      id: 'law', title: 'The law', when: '1884',
      pages: [
        { t: 'cover', title: 'The law', lines: ['Virginia, 1884'],
          lead: 'How the state came to own the bodies of the people it executed.' },
        { t: 'text', h: 'A supply of bodies', p: [
          'In the nineteenth century a medical school needed corpses to teach anatomy, and almost no one gave a body willingly. Virginia\u2019s schools bought from grave robbers. The graves they opened were mostly those of Black Richmonders and the poor.',
          'In 1884 the General Assembly answered the anger at grave robbing with a law. It gave the anatomy professors a lawful supply: the dead whom no one claimed, and the bodies of the executed. It took away the family\u2019s right to object.' ] },
        { t: 'pic', img: 'img/acts-1884-chapter-48.jpg', iw: 584, ih: 406,
          alt: 'Printed text of Chapter 48 of the Virginia Acts of 1883-84.',
          cap: '\u201cAn ACT to promote Medical Science, and to protect Graves and Cemeteries from desecration.\u201d In force January 28, 1884.',
          src: 'Acts of Assembly, 1883\u201384, chapter 48.' },
        { t: 'text', h: 'Two more laws', p: [
          'In 1894 Virginia made attempted rape a capital crime. For rape and attempted rape it executed only Black people.',
          'In 1908 a new law let a family claim its dead. The family had to learn the date and pay to bring the body home.' ] },
        { t: 'stats', h: 'What it came to',
          after: 'The files that follow are about one person each. They are built from the newspapers of the time. Each quotation is copied from the page, and the page can be opened and checked.' }
      ]
    },
    {
      id: 'hopkins', title: 'Morris Hopkins', when: '1895', eid: 'anat-18950424-unknown-01',
      pages: [
        { t: 'cover', eid: 'anat-18950424-unknown-01',
          lead: 'His father drove in from the country with a wagon to bring him home. The Board\u2019s secretary refused him.' },
        { t: 'text', h: 'The request', p: [
          'Morris Hopkins was hanged in Henrico County on Wednesday, April 24, 1895, for murder.',
          'He had asked that his body go to his father, to be buried beside his sister Julia.' ],
          src: 'Richmond Dispatch, April 26, 1895, page 2; Richmond Planet, May 4, 1895, page 1.' },
        { t: 'clip', h: 'The wagon', art: 'A0037', read: true,
          before: 'The Richmond Planet, the city\u2019s Black weekly, described what happened at the jail.' },
        { t: 'clip', h: 'The secretary\u2019s explanation', art: 'A0033', read: true,
          before: 'His father drove home without him. That night a reporter for the Richmond Dispatch found the secretary of the Board.' },
        { t: 'clip', h: 'His mother', art: 'A0036', read: true,
          before: 'The Planet spoke with his mother.' },
        { t: 'clip', h: 'A white daily objects', art: 'A0034', read: true,
          before: 'Two days after the hanging the Richmond Dispatch took the family\u2019s side.' },
        { t: 'clip', h: 'A law that should be modified', art: 'A0035', read: true,
          before: 'The Staunton Vindicator followed a week later.',
          note: 'The Vindicator has the body going to the University of Virginia. The Richmond papers have it taken for the Medical College.' },
        { t: 'clip', h: 'The press keeps at it', art: 'A0042', read: true,
          before: 'By May 10 the Dispatch could say that the Virginia press was denouncing the law, and that this case was the reason.' },
        { t: 'clip', h: 'A bill', art: 'A0046', read: true,
          before: 'In December a delegate brought it to the General Assembly.',
          note: 'No sign that the bill became law has been found. The Board went on taking bodies from families for twelve more years.' },
        { t: 'end', h: 'What is not known', eid: 'anat-18950424-unknown-01',
          p: ['No source found so far says what was done with Morris Hopkins\u2019s body at the college, or where his remains lie.'],
          credit: 'This file is built from the Richmond Dispatch, the Richmond Planet and the Staunton Vindicator, April to December 1895.' }
      ]
    },
    {
      id: 'marable', title: 'Solomon Marable', when: '1896', eid: 'anat-18960703-51147-01',
      pages: [
        { t: 'cover', eid: 'anat-18960703-51147-01',
          fate: 'Two medical colleges held his body. On the fourth day he was buried in North Carolina, with his wife at the grave.',
          lead: 'An editor promised him that his body would go to his wife. Keeping the promise took four days.' },
        { t: 'pic', img: 'img/planet-1896-07-11-marable.jpg', iw: 526, ih: 704,
          alt: 'Newspaper halftone portrait of a man.',
          cap: 'Solomon Marable. The Planet printed the photograph on its front page.',
          src: 'Richmond Planet, July 11, 1896, page 1.', url: 'https://www.loc.gov/resource/sn84025841/1896-07-11/ed-1/?sp=1' },
        { t: 'text', h: 'The charge', p: [
          'Solomon Marable was hanged at Farmville on July 3, 1896, for the murder of Lucy Pollard.',
          'He said to the end that another man had killed her, and that the women accused with him were innocent.' ] },
        { t: 'quote', h: 'His dying declaration',
          q: ['There is but one thing that worries me, that I should have to die while the man that killed Mrs Pollard should go free. David James Thompson killed Mrs. Pollard and got me in this scrape. Thompson got the money. The women are innocent.'],
          src: 'Richmond Planet, July 11, 1896, page 1.', url: 'https://www.loc.gov/resource/sn84025841/1896-07-11/ed-1/?sp=1' },
        { t: 'doc', h: 'His last request',
          before: 'Before the hanging he spoke with John Mitchell, Jr., the editor of the Richmond Planet.',
          img: 'img/cases/marable-1896-07-11-last-request.jpg', iw: 720, ih: 369,
          alt: 'Newspaper column headed His Last Request. The transcription follows.',
          lines: [
            { hd: 'His Last Request.' },
            'I received a letter from my wife. She wants my body sent to her. I would like to have it sent to her.\u201d Editor Mitchell promised that as far as he was able he would have it done. This seemed to relieve Marable. He had once before made a similar request;\u2014that his body be sent to his wife in North Carolina.' ],
          src: 'Richmond Planet, July 11, 1896, page 1.', url: 'https://www.loc.gov/resource/sn84025841/1896-07-11/ed-1/?sp=1' },
        { t: 'text', h: 'The Board\u2019s claim', p: [
          'Dr. William P. Matthews, the secretary of the Anatomical Board, had already demanded the body. Behind the courthouse the judge and the sheriff went over the law. They decided the Board must have an agent on the ground and guarantee the expenses before it could take possession. Otherwise the sheriff would give the body to Marable\u2019s friends.',
          'An agent was found. A Farmville undertaker boxed the body and shipped it to Richmond, to the University College of Medicine. Mitchell and the Richmond funeral director W. S. Selden rode the same train.' ],
          src: 'Richmond Planet, July 11, 1896, page 1.', url: 'https://www.loc.gov/resource/sn84025841/1896-07-11/ed-1/?sp=1' },
        { t: 'clip', h: 'The four o\u2019clock train', art: 'A0049', read: true,
          before: 'The Times of Richmond reported the shipment the next morning.' },
        { t: 'pic', img: 'img/planet-1896-08-08-depot.jpg', iw: 579, ih: 698,
          alt: 'Newspaper line drawing of a railroad depot platform with a long box on it and men standing near.',
          cap: '\u201cMarable\u2019s Body at the Depot \u2026 The long box contains the remains. Drawn by Editor Mitchell from a photograph taken by himself on the spot.\u201d',
          src: 'Richmond Planet, August 8, 1896.' },
        { t: 'doc', h: 'The order to deliver',
          before: 'On Saturday, July 4, Mitchell and a delegation of Black ministers called on Dr. Hunter McGuire, the president of the University College of Medicine, and asked for the body.',
          img: 'img/cases/marable-1896-07-11-order.jpg', iw: 720, ih: 459,
          alt: 'Newspaper column headed The Order to Deliver, printing a short note. The transcription follows.',
          lines: [
            { hd: 'The Order to Deliver.' },
            '\u201cWell, I can control it then,\u201d he replied. He wrote a note, the substance of which was as follows:',
            'Richmond, Va., July 4, 1896. Demonstrator in Anatomy, U. C. of M.',
            'Please deliver to Mr. John Mitchell and others the body of Marable.',
            { sig: 'Hunter McGuire, President U. C. M.' } ],
          src: 'Richmond Planet, July 11, 1896, page 1.', url: 'https://www.loc.gov/resource/sn84025841/1896-07-11/ed-1/?sp=1' },
        { t: 'doc', h: 'Arrested again',
          before: 'Selden took the body to his undertaking rooms. Later that day Dr. Matthews met Mitchell in the street.',
          img: 'img/cases/marable-1896-07-11-arrest.jpg', iw: 720, ih: 540,
          alt: 'Two newspaper passages, headed Would Arrest Them and Marable Again Arrested. The transcription follows.',
          lines: [
            { hd: 'Would Arrest Them.' },
            '\u201cI am going to have you and Selden arrested for abducting the body.\u201d said Dr. Matthews. \u201cAll right, sir, Go ahead!\u201d was the editor\u2019s quiet response as he drove to the establishment of Selden, where a crowd had gathered',
            { hd: 'Marable Again Arrested.' },
            'They had again arrested Solomon Marable. This time, they had to take his body by force, Selden refusing to deliver it.' ],
          note: 'Matthews swore out a warrant, and Mitchell was bailed at the police station. The body was carried to the Medical College of Virginia.',
          src: 'Richmond Planet, July 11, 1896, page 1.', url: 'https://www.loc.gov/resource/sn84025841/1896-07-11/ed-1/?sp=1' },
        { t: 'pic', img: 'img/planet-1896-08-01-holmes-baker.jpg', iw: 781, ih: 508,
          alt: 'Newspaper line drawing of a group of men at night outside a building, one holding a lantern.',
          cap: '\u201cRev. J. H. Holmes calling upon Chris Baker to give up the body of Marable.\u201d That night Matthews gave way and wrote an order for the body. The party drove to the college near midnight.',
          src: 'Richmond Planet, August 1, 1896.' },
        { t: 'pic', img: 'img/planet-1896-08-01-dissecting-room.jpg', iw: 819, ih: 1228,
          alt: 'Newspaper front page with a line drawing of a room in which two men stand beside a barrel. A third figure is partly inside the barrel.',
          cap: '\u201cScene in the Dissecting Room.\u201d The Planet\u2019s caption names Chris Baker, the funeral director W. S. Selden, and \u201cthe man partly in the barrel\u201d as Solomon Marable.',
          src: 'Richmond Planet, August 1, 1896.' },
        { t: 'doc', h: 'What Mitchell saw',
          before: 'Mitchell went into the dissecting room.',
          img: 'img/cases/marable-1896-07-11-barrel.jpg', iw: 720, ih: 486,
          alt: 'Newspaper paragraph. The transcription follows.',
          lines: [
            'Directly in front of him was the box and the coffin in which that afternoon Solomon Marable\u2019s remains had rested. Looking a few feet further was the naked body of a man extending from a barrel into which it had been forced. Every rag of clothes had been cast aside. The barrel had been placed on its side and vain efforts had been made to pull him out of it, but his doubled-up limbs rendered the task hopeless. He had been salted down and on the floor was a large quantity of it, mixed with blood.' ],
          src: 'Richmond Planet, July 11, 1896, page 1.', url: 'https://www.loc.gov/resource/sn84025841/1896-07-11/ed-1/?sp=1' },
        { t: 'doc', h: 'Sunday morning',
          img: 'img/cases/marable-1896-07-11-wounds.jpg', iw: 720, ih: 668,
          alt: 'Two newspaper passages, the second under the heading Punturing the Dead Man. The transcription follows.',
          lines: [
            'In the morning Funeral Director Selden secure the body and carried it back to his undertaking rooms at 1308 E. Leigh St. The barrel had to be knocked to pieces in order to get the body out. Chris. Baker said he would not be able to get it in the coffin again. It had swollen considerably.',
            { hd: 'Punturing the Dead Man' },
            'An incision had been made in the throat, the artery severed and the body punctured in more than a dozen places. A surgeon\u2019s knife blade was found in Marable\u2019s neck. It seemed to have been done with a view to making embalming difficult, and to make it so that the railroad company would not receive it for shipment.' ],
          note: 'Spelling as printed. The last sentence is the Planet\u2019s belief about why it was done.',
          src: 'Richmond Planet, July 11, 1896, page 1.', url: 'https://www.loc.gov/resource/sn84025841/1896-07-11/ed-1/?sp=1' },
        { t: 'clip', h: 'What the daily paper printed', art: 'A0052', read: true,
          before: 'The Richmond Dispatch told the same four days this way.' },
        { t: 'doc', h: 'Stovall, North Carolina',
          before: 'Selden left Richmond with the coffin on Sunday afternoon. On Monday the police court dismissed the charges against him and Mitchell. At Stovall the grave was half dug at the usual burying ground when a Mr. Stovall stopped it. A second burying ground was refused. An old white man offered a place on one of his farms, then came back to say his wife would not allow it.',
          img: 'img/cases/marable-1896-07-11-place.jpg', iw: 720, ih: 238,
          alt: 'Newspaper paragraph headed A Place Secured. The transcription follows.',
          lines: [
            { hd: 'A Place Secured,' },
            'In a few minutes, afterwards, the news reached them that they had succeeded in getting a place to bury the body, at a Mr. J. S. Cox (white) about three miles from the station.' ],
          src: 'Richmond Planet, July 11, 1896, page 1.', url: 'https://www.loc.gov/resource/sn84025841/1896-07-11/ed-1/?sp=1' },
        { t: 'doc', h: 'The burial',
          img: 'img/cases/marable-1896-07-11-widow.jpg', iw: 720, ih: 474,
          alt: 'Newspaper column headed Sent for the Widow. The transcription follows.',
          lines: [
            { hd: 'Sent for the Widow.' },
            'The widow was not at the place for she did not know where her poor husband would be buried. She was sent for and was found about two miles from the place.',
            'She was brought in a cart with two sisters, and her child accompanied her with several other friends. The body was then taken from the house of Mr. Cox and carried about 400 yards to the grave. There was a large attendance, considering the rain continued to fall.' ],
          src: 'Richmond Planet, July 11, 1896, page 4.', url: 'https://www.loc.gov/resource/sn84025841/1896-07-11/ed-1/?sp=4' },
        { t: 'quote', h: 'At the grave',
          q: ['The widow shed tears and thanked the people of Virginia for their kindness toward her and may God bless John Mitchell, Jr.'],
          after: 'Selden had brought her five dollars from Mitchell. She received her husband because an editor with money, lawyers, ministers and a printing press made it his business.',
          src: 'Richmond Planet, July 11, 1896, page 4.', url: 'https://www.loc.gov/resource/sn84025841/1896-07-11/ed-1/?sp=4' },
        { t: 'end', h: 'What is not known', eid: 'anat-18960703-51147-01',
          p: ['The Planet puts the grave on the land of J. S. Cox, about three miles from Stovall station. Nothing has been done yet to find it.'],
          credit: 'This file follows the account John Mitchell, Jr. printed in the Richmond Planet on July 11, 1896.' }
      ]
    },
    {
      id: 'williams', title: 'Charles Williams', when: '1897', eid: 'anat-18970106-51710-02',
      pages: [
        { t: 'cover', eid: 'anat-18970106-51710-02',
          fate: 'The Board gave up its claim. His mother took him home to Princess Anne County.',
          lead: 'His mother asked for his body months before the hanging, and the Board agreed. Grave robbers came looking for him anyway.' },
        { t: 'text', h: 'The sentence', p: [
          'Charles Williams was convicted in Norfolk of the murder of George Bess. The Supreme Court of Appeals of Virginia decided his appeal on September 24, 1896.',
          'By October the hanging was set for December 4.' ],
          src: 'Williams v. Commonwealth, 93 Va. 769 (1896); Richmond Dispatch, October 16, 1896, page 8.' },
        { t: 'clip', h: 'A mother writes to the sergeant', art: 'A0057', read: true,
          before: 'His mother wrote from Princess Anne County to the officer who would hang him.' },
        { t: 'clip', h: 'The Board gives way', art: 'A0059', read: true,
          before: 'Before the month was out an answer came from Richmond.' },
        { t: 'text', h: 'The hanging', p: [
          'The date was put off. On the morning of January 5, 1897, Williams and William Downing were hanged together in the yard of the Norfolk city jail.',
          'A doctor from a Richmond college had come for Downing\u2019s body.' ],
          src: 'The Norfolk Virginian, January 6, 1897, page 6.', url: 'https://www.loc.gov/resource/sn85025715/1897-01-06/ed-1/?sp=6' },
        { t: 'clip', h: 'Two bodies', art: 'A0061', read: true,
          before: 'The Norfolk paper reported what became of each man.' },
        { t: 'clip', h: 'The grave robbers', art: 'A0062', read: true,
          before: 'Within a week men were opening graves to find him.' },
        { t: 'end', h: 'What is not known', eid: 'anat-18970106-51710-02',
          p: ['The Alexandria Gazette does not say whether the men found his grave.',
              'One search result, not yet read, has Williams\u2019s body going to the Board. The Norfolk Virginian, which printed the funeral, says his mother took it.'],
          credit: 'This file is built from the Richmond Dispatch, the Norfolk Virginian and the Alexandria Gazette, October 1896 to January 1897.' }
      ]
    },
    {
      id: 'fife', title: 'Joseph Fife', when: '1897', eid: 'anat-18970826-51760-01',
      pages: [
        { t: 'cover', eid: 'anat-18970826-51760-01',
          lead: 'A college gave up its claim to his body in writing. The Board sent the body somewhere else.' },
        { t: 'pic', img: 'img/planet-1897-09-04-fife-father.jpg', iw: 481, ih: 543,
          alt: 'Newspaper halftone of a young man seated and an older man standing beside him.',
          cap: 'Joseph Fife, seated, and his father. John Mitchell, Jr., the editor of the Richmond Planet, took the photograph on August 25, 1897, the day before the hanging. Fife is barefoot.',
          src: 'Richmond Planet, September 4, 1897. Date of the photograph from ' + HEGG + '.' },
        { t: 'text', h: 'The charge', p: [
          'Fife was about nineteen. In July 1897 he was indicted in Richmond for attempted criminal assault, the newspapers\u2019 phrase for attempted rape. The jury took half an hour.',
          'Virginia had made the attempt a hanging crime only three years before. He was sentenced to hang.' ],
          src: HEGG + ', from the Norfolk Virginian, July 17 and 21, 1897.' },
        { t: 'quote', h: 'Before the hanging',
          before: 'Nearly three weeks before the day, the Planet wrote that a request would be made to the Anatomical Board for his body. Of the law that gave the Board its claim, it said:',
          q: ['\u201ca hideous enactment, and every feeling of nature is against it.\u201d'],
          src: 'Richmond Planet, August 7, 1897, as quoted in ' + HEGG + '. The page has not been read for this file.' },
        { t: 'doc', h: 'The secretary\u2019s answer', art: 'A0067',
          before: 'His mother and the Rev. S. C. Burrell went to see Dr. William P. Matthews, the secretary of the Board.',
          img: 'img/cases/fife-1897-08-28-usual-action.jpg', iw: 720, ih: 708,
          alt: 'Newspaper column headed Dr. Matthews\u2019 Usual Action. The transcription follows.',
          lines: [
            { hd: 'Dr. Matthews\u2019 Usual Action.' },
            'Dr. William P. Matthews, secretary of the Anatomical Board resorted to the same tactics, which he so unsuccessfully employed in the Solomon Marable case.',
            'He told Rev. S. C. Burrell and Mrs. Fife, who together had called to see him that he could not tell to what college the body would be assigned until near the time for the execution.',
            'When that was ascertained he could call on the college aforesaid and if it would waive its right to the body, the family could have it.',
            'On the 24th inst., he informed Rev Burrell that it would be consigned to the Medical College of Virginia on College and Marshall Sts. According by the kindness of Dr W. Augustus Lee, Rev. Burrell secured the following order:' ],
          src: PLANET + '.' },
        { t: 'doc', h: 'The college gives up its claim', art: 'A0067',
          before: 'Burrell went to the Medical College and came away with this order to the city sergeant. It is dated the day before the hanging.',
          img: 'img/cases/fife-1897-08-28-waiver.jpg', iw: 720, ih: 778,
          alt: 'Newspaper column headed Yielded Up Their Right, printing a letter. The transcription follows.',
          lines: [
            { hd: 'Yielded Up Their Right.' },
            'Claiborne Epps, Esq., Sergeant of City of Richmond,',
            'Dear Sir:\u2014The family of Fife, condemned to be hanged to-morrow, having asked for the privilege of interring the remains, the faculty of the Medical College of Virginia, entitled to the possession of the body after execution (as I am informed) hereby waives its right and authorizes you to deliver it (Fife\u2019s body) to his near relatives.',
            { sig: 'H. H. Levy, M. D., Chairman, Faculty of Medical College of Virginia.' } ],
          src: PLANET + '.' },
        { t: 'pic', img: 'img/planet-1897-08-28-fife-gallows.jpg', iw: 820, ih: 1118,
          alt: 'Newspaper line drawing of a wooden scaffold with four men standing on the platform, one of them under the rope. The printed caption reads Fife on the Gallows.',
          cap: '\u201cFife on the Gallows.\u201d He was hanged in Richmond on the morning of August 26, 1897. The Planet printed this drawing with its report.',
          src: PLANET + '.' },
        { t: 'doc', h: 'At the scaffold', art: 'A0067',
          img: 'img/cases/fife-1897-08-28-sad-news.jpg', iw: 720, ih: 670,
          alt: 'Newspaper column headed The Sad News for a Mother. The transcription follows.',
          lines: [
            { hd: 'The Sad News for a Mother.' },
            'Dr. Matthews was present at the execution, and after having encouraged the family to believe that they would secure the remains deliberately assigned them to the Medical Department of the University of Virginia, where the order in question would become inoperative.',
            'The heart-broken father had to return home, where a distressed mother was already incapacitated by the dreadful calamity which had overtaken her boy, and he dare not tell her the dreadful news which had come so suddenly to him.',
            '[\u2026] He also asked to see his mother. This could not be complied with.' ],
          src: PLANET + '.' },
        { t: 'pic', img: 'img/planet-1897-08-28-fife-drop.jpg', iw: 820, ih: 937,
          alt: 'Newspaper line drawing of the same scaffold. Three men stand on the platform. Below it a hooded figure hangs. The printed caption reads The Drop.',
          cap: '\u201cThe Drop.\u201d The second of the Planet\u2019s drawings.',
          src: PLANET + '.' },
        { t: 'doc', h: 'Three telegrams', art: 'A0067',
          before: 'The body was shipped to Charlottesville. The family and Burrell followed it by wire.',
          img: 'img/cases/fife-1897-08-28-telegrams.jpg', iw: 720, ih: 1499,
          alt: 'Newspaper column printing three short messages. The transcription follows.',
          lines: [
            'Union Station, Charlottesville, Va., August 26th, 1897. To Rev. S. C. Burrell, Corner 3rd and Leigh Sts., Richmond, Va., The body has been released. See Dr. Matthews.',
            { sig: 'Rev R. B. Hardy.' },
            'George Fife, Richmond, Va., See Dr Matthews, Manchester, about body of Joe Fife.',
            { sig: 'W. G. Christian' },
            'Dr. W. G. Christian, University of Virginia, Dear Sir: Have been seen\u2014satisfactory.',
            { sig: 'W. P. Matthews.' } ],
          note: 'The Planet calls W. G. Christian the president of the University of Virginia. It says he would act only on hearing from Matthews, and that Matthews was \u201cvery wrathy\u201d when shown Christian\u2019s telegram.',
          src: PLANET + '.' },
        { t: 'quote', h: 'Too late', art: 'A0067',
          q: ['But it was too late. The expense was too great for Rev. Burrell, and Fife\u2019s parents were penniless, so the struggle had to be given up and Fife\u2019s remains are now in Charlottesville, Virginia.'],
          after: 'The college had given up its claim. The university had released the body. The secretary had at last written his consent. What was left was the cost of bringing a body home, and the family did not have it.',
          src: PLANET + '.' },
        { t: 'clip', h: 'What the daily paper printed', art: 'A0066',
          before: 'The Times of Richmond gave the body one line of its headline.',
          q: 'His Body Was Shipped to the University of Virginia for Medical Purposes.' },
        { t: 'end', h: 'What is not known', eid: 'anat-18970826-51760-01',
          p: ['The Planet\u2019s last word is that his remains were in Charlottesville. No source found so far says what became of them there, or where they lie.'],
          credit: 'This file follows the Richmond Planet\u2019s account and ' + HEGG + '.' }
      ]
    },
    {
      id: 'watts', title: 'Walter W. Watts', when: '1900',
      pages: [
        { t: 'cover', title: 'Walter W. Watts', lines: ['Lynched at Newport News, January 1900', 'Not executed by the state'],
          lead: 'A mob killed him. The county would have had to bury him, so the Board claimed him. A medical class had begun dissecting him when his father sent for the body.' },
        { t: 'text', h: 'A lynching, not a hanging', p: [
          'Walter W. Watts was a white man. The Richmond Dispatch called him \u201cthe Roanoke man.\u201d A mob lynched him at Newport News in the first week of January 1900.',
          'He was not executed by the state. This file is here because of how the Board came to have his body.' ],
          src: 'Richmond Dispatch, January 9, 1900, page 6. His race is as listed in Brundage\u2019s inventory of Virginia lynchings, in Kevin Hegg\u2019s list.' },
        { t: 'doc', h: 'Shipped to the college',
          before: 'When his father learned how he had died, he would not take the body.',
          img: 'clips/1900-01-09-watts-sn85038614-p6.png', iw: 760, ih: 765,
          alt: 'Newspaper report headed Body of Watts Here. The transcription follows.',
          lines: [
            { hd: 'Body of Watts Here.' },
            { hd: 'It Was Shipped to the Medical College of Virginia.' },
            'The body of Walter W. Watts, the Roanoke man who was lynched at Newport News last week, is now at the Medical College of Virginia, whither it was shipped Saturday. It arrived too late for admission to the college Saturday, and remained in the express office Sunday.',
            'Under the law providing for furnishing the State Anatomical Board with subjects for vivisection in the various medical colleges, the bodies of all prisoners who die while in the custody of the State, are subjects. It sometimes happens, however, that the bodies are turned over to friends of the deceased, but inasmuch as Watts\u2019s father declined to receive the remains of his son, after learning the cause and manner of his death, the body was shipped here. It has not yet been determined what disposition will be made of the body.' ],
          src: 'Richmond Dispatch, January 9, 1900, page 6.', url: 'https://www.loc.gov/resource/sn85038614/1900-01-09/ed-1/?sp=6' },
        { t: 'text', h: 'How the law reached him', p: [
          'The anatomy law gave the Board the bodies the public would otherwise have to bury. With his father refusing, the burial fell to the county, and so the Board had a claim.',
          'It made no difference that he had been killed by a mob.' ],
          src: 'Richmond Dispatch, January 20, 1900, page 6.', url: 'https://www.loc.gov/resource/sn85038614/1900-01-20/ed-1/?sp=6' },
        { t: 'doc', h: 'Claimed from the dissecting table',
          before: 'Two weeks after the lynching his father sent for him.',
          img: 'clips/1900-01-20-watts-sn85038614-p6.png', iw: 760, ih: 1398,
          alt: 'Newspaper report headed To Be Buried by His Father. The transcription follows.',
          lines: [
            { hd: 'To Be Buried by His Father.' },
            { hd: 'Body of Young Watts Claimed from the Dissecting Table.' },
            'The body of young W. W. Watts, who was lynched at Newport News a few days ago, has at last been claimed by his father, and will be interred by him.',
            'The father refused to take charge of the remains when informed that his son had been lynched. Their interment, therefore, devolved upon the county authorities. The body was claimed by the State Anatomical Board, under the law which provides that the bodies of paupers and prisoners shall be surrendered to the board to be turned over to medical colleges for dissection. The law applied to Watts\u2019s body because of the county\u2019s having to bury him.',
            'The body was brought to the Medical College of Virginia, in this city, a day or two after the lynching. The third-year\u2019s class had begun dissecting it. Yesterday a representative of the father, who lives in Lynchburg, called on Dr. Clifton M. Miller, the secretary of the Anatomical Board, and asked the surrender of the body. It is presumed this was readily granted, though Dr. Miller declined to discuss the matter.',
            'At any rate, the students at the Medical College of Virginia say an undertaker came to the institution yesterday and took the body off to prepare it for burial. Mr. Richardson, of the undertaking firm of Richardson & Chappell, declined to discuss the subject when approached last night, though admitting that the body was then in his morgue.',
            'It was learned, however, that the body will, perhaps, be taken to Lynchburg this morning. The body was secured for the father by a friend in this city.' ],
          src: 'Richmond Dispatch, January 20, 1900, page 6.', url: 'https://www.loc.gov/resource/sn85038614/1900-01-20/ed-1/?sp=6' },
        { t: 'end', h: 'What is not known',
          p: ['The Dispatch expected the body to go to Lynchburg the next morning. Later papers say it was sent there for burial; those reports have not been read against the page for this file.',
              'Nothing read so far says how far the dissection had gone.'],
          credit: 'This file is built from two reports in the Richmond Dispatch, January 9 and 20, 1900.' }
      ]
    },
    {
      id: 'mooring', title: 'James Mooring Jr.', when: '1943', eid: 'anat-19430319-51710-01',
      pages: [
        { t: 'cover', eid: 'anat-19430319-51710-01',
          fate: 'The body went to the State Anatomical Board. The record does not name a school.',
          lead: 'This file is one sheet of paper: his death certificate. Where an undertaker would sign, there is a rubber stamp.' },
        { t: 'text', h: 'One sheet of paper', p: [
          'The other files are built from newspapers. No newspaper report of James Mooring\u2019s trial or death has been read for this site. A search of the Library of Congress\u2019s newspapers for 1942 and 1943 found none.',
          'What this site holds is his death certificate. The doctor who signed it dated it March 19, 1943, the day of the execution.',
          'The next pages show the form whole, and then three parts of it.' ] },
        { t: 'pic', img: 'img/certs/1943-03-19-mooring.jpg', iw: 1300, ih: 1124,
          alt: 'A Virginia certificate of death, a printed form filled in by hand. The next three pages show parts of it and type out what they say.',
          cap: 'Certificate of death for James Mooring Jr., Commonwealth of Virginia, 1943.',
          src: 'Virginia Department of Health, certificate of death for James Mooring Jr., state file no. 5434, 1943. Located by Kevin Hegg in Ancestry\u2019s digitized set. The Social Security number field is covered.' },
        { t: 'doc', h: 'What the form says of him',
          before: 'He was born in Norfolk and was twenty-two years old. The form names his father and mother.',
          img: 'img/cases/mooring-1943-03-19-who.jpg', iw: 490, ih: 455,
          alt: 'Lines 4 to 16 of the certificate, filled in by hand. The transcription follows.',
          lines: [
            '4. Sex: M. 5. Color or race: C. 6. (a) Single, married, widowed, divorced: single.',
            '6. (b) Name of husband or wife: [left blank]',
            '7. Date of birth of deceased: May 8, 1920.',
            '8. Age: 22 years, 10 months.',
            '9. Birthplace: Norfolk, Virginia.',
            '10. Usual occupation: none.',
            '11. Industry or business: [left blank]',
            'Father. 12. Name: Bunch Mooring. 13. Birthplace: Norfolk, Va.',
            'Mother. 14. Maiden name: Roxana Battle [first name uncertain]. 15. Birthplace: N.C.',
            '16. (a) Informant\u2019s own signature: C. C. Peyton. (b) Address: 500 Spring St., Richmond, Va.' ],
          note: 'His mother\u2019s first name is hard to read, and Roxana is a best reading. The informant is the person who supplied these facts. The doctor who signed the certificate gives the same address, 500 Spring Street. The form gives the place of death as the Virginia State Penitentiary.',
          src: 'Virginia Department of Health, certificate of death for James Mooring Jr., state file no. 5434, 1943. Located by Kevin Hegg in Ancestry\u2019s digitized set.' },
        { t: 'doc', h: 'The cause of death',
          before: 'He died at 8:39 in the morning.',
          img: 'img/cases/mooring-1943-03-19-cause.jpg', iw: 585, ih: 222,
          alt: 'The medical certification on the certificate, lines 20 and 21, lettered by hand in capitals. The transcription follows.',
          lines: [
            { hd: 'Medical certification' },
            '20. Date of death: March 19, 1943, 8:39 A.M.',
            '21. I hereby certify that I attended the deceased from [left blank] to [left blank]; that I last saw him alive on Mar. 19, 1943; and that death occurred on the date and hour stated above.',
            'Immediate cause of death: Electrocution by order of Corp. Court Norfolk City, Va. Part II.' ],
          note: 'Lower down, the form asks whether a death from external causes was an accident, a suicide or a homicide. The answer lettered in is \u201c(See above).\u201d The doctor signs C. C. Chewning Jr., M.D., and dates it 3/19/43.',
          src: 'Virginia Department of Health, certificate of death for James Mooring Jr., state file no. 5434, 1943. Located by Kevin Hegg in Ancestry\u2019s digitized set.' },
        { t: 'doc', h: 'Where the undertaker signs',
          before: 'Lines 17 and 18 say what was done with the body.',
          img: 'img/cases/mooring-1943-03-19-lines.jpg', iw: 792, ih: 192,
          alt: 'Lines 17 and 18 of the certificate. The words State Anatomical Board are stamped twice. The transcription follows.',
          lines: [
            '17. (a) Burial, cremation, or removal? removal',
            '(b) Place: [left blank] Date: Mar 19 1943',
            '18. (a) Signature of funeral director: State Anatomical Board',
            '(b) Address: State Anatomical Board' ],
          note: 'The word \u201cremoval\u201d and the date are written by hand. \u201cState Anatomical Board\u201d is a rubber stamp, struck once on each line. No place is given. The body left the penitentiary the day he died.',
          src: 'Virginia Department of Health, certificate of death for James Mooring Jr., state file no. 5434, 1943. Located by Kevin Hegg in Ancestry\u2019s digitized set.' },
        { t: 'stats', h: 'Often enough to have a stamp made', from: 1940, to: 1948, white: true,
          before: 'A stamp is made for words that are written again and again. These are the site\u2019s counts for the years around his death.',
          after: 'Since 1908 the law had let a family claim its dead, if the family learned the date and paid to bring the body home. Nothing on the certificate says whether his was told.' },
        { t: 'doc', h: 'Seven months later, the same form',
          before: 'Harry Farris, a white man, was electrocuted on October 15, 1943. His certificate is the same printed form. On his, the same lines are filled in by hand.',
          img: 'img/cases/farris-1943-10-15-lines.jpg', iw: 900, ih: 223,
          alt: 'Lines 17 and 18 of the certificate of Harry Farris, filled in by hand. The transcription follows.',
          lines: [
            '17. (a) Burial, cremation, or removal? removal',
            '(b) Place: Forest Lawn [reading uncertain]. Date: Oct. 16, 1943',
            '18. (a) Signature of funeral director: Jos. W. Bliley Co.',
            '(b) Address: Richmond, Va.' ],
          note: 'An undertaker signed for him, and a place is written on the line that Mooring\u2019s certificate leaves blank. The place name is hard to read. Forest Lawn is one reading; Kevin Hegg\u2019s notes give Crest Lawn.',
          src: 'Virginia Department of Health, certificate of death for Harry Edward Farris, 1943. Located by Kevin Hegg in Ancestry\u2019s digitized set.' },
        { t: 'end', h: 'What is not known', eid: 'anat-19430319-51710-01',
          p: ['Which medical school received him. The certificate names only the Board.',
              'Whether his father or mother asked for his body, or was told where it had gone.',
              'What happened at his trial. The record used here gives the charge as murder and nothing more.',
              'Where his remains are.'],
          credit: 'This file is built from the death certificates of James Mooring Jr. and Harry Farris, and from the site\u2019s data for 1940 to 1948.' }
      ]
    }
  ];
  var PLANNED = [];

  /* ---------- small helpers ---------- */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function fmtDate(iso) {
    var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || '');
    if (!m) { return iso || ''; }
    return MONTHS[+m[2] - 1] + (+m[3] ? ' ' + (+m[3]) + ',' : '') + ' ' + m[1];
  }
  function el(tag, attrs, kids) {
    var n = document.createElement(tag), k;
    for (k in attrs || {}) {
      if (attrs[k] == null) { continue; }
      if (k === 'text') { n.textContent = attrs[k]; } else { n.setAttribute(k, attrs[k]); }
    }
    (kids || []).forEach(function (c) { if (c) { n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); } });
    return n;
  }
  function paras(list, cls) {
    return (list || []).map(function (s) {
      if (typeof s === 'string') { return el('p', { class: cls || null, text: s }); }
      return s.hd ? el('p', { class: 'hd', text: s.hd }) : el('p', { class: 'sig', text: s.sig });
    });
  }
  function srcLine(text, art, url) {
    var a = url ? { url: url } : art && artById[art], p = el('p', { class: 'src' }, [text || '']);
    if (a && a.url) {
      p.appendChild(document.createTextNode(' '));
      p.appendChild(el('a', { href: a.url, target: '_blank', rel: 'noopener', text: 'Open the page \u2192' }));
    }
    return p;
  }
  function picture(pg) {
    return el('figure', null, [
      el('img', { src: pg.img, width: pg.iw || null, height: pg.ih || null, alt: pg.alt || '', loading: 'lazy', decoding: 'async' }),
      pg.cap ? el('figcaption', { text: pg.cap }) : null
    ]);
  }

  /* ---------- one sheet for each kind of page ---------- */
  var KIND = {
    cover: function (pg, file, fi) {
      var e = pg.eid && exById[pg.eid], kids = [el('p', { class: 'kicker', text: 'File ' + (fi + 1) })];
      kids.push(el('h1', { text: e ? e.name : pg.title }));
      if (e) {
        kids.push(el('p', { class: 'meta', text: 'Executed ' + fmtDate(e.date) + ' \u00b7 ' + e.method }));
        kids.push(el('p', { class: 'meta', text: [[e.race, (e.sex || '').toLowerCase()].join(' ').trim(), e.county, 'Convicted of ' + (e.crime || '').toLowerCase()].filter(Boolean).join(' \u00b7 ') }));
        if (e.status === 'Yes') { kids.push(el('span', { class: 'stamp', text: 'State Anatomical Board' })); }
        if (e.status === 'Yes' || pg.fate) {
          kids.push(el('p', { class: 'fate', style: e.status === 'Yes' ? null : 'margin-top:1rem', text: pg.fate || 'The body was sent to ' + (/^University|^Medical/.test(e.school) ? 'the ' : '') + e.school + '.' }));
        }
      } else { (pg.lines || []).forEach(function (l) { kids.push(el('p', { class: 'meta', text: l })); }); }
      if (pg.lead) { kids.push(el('p', { class: 'lead', style: 'margin-top:1rem', text: pg.lead })); }
      kids.push(el('p', { class: 'hint', text: file.pages.length + ' pages \u00b7 swipe, or use the arrows' }));
      return { cls: 'cover', kids: kids };
    },
    text: function (pg) {
      return { cls: 'text', kids: [el('h2', { text: pg.h })].concat(paras(pg.p), pg.src ? [srcLine(pg.src)] : []) };
    },
    quote: function (pg) {
      return { cls: 'quote', kids: [
        pg.h ? el('h2', { text: pg.h }) : null,
        pg.before ? el('p', { text: pg.before }) : null,
        el('blockquote', null, paras(pg.q)),
        srcLine(pg.src, pg.art, pg.url),
        pg.after ? el('p', { style: 'margin-top:1rem', text: pg.after }) : null
      ] };
    },
    pic: function (pg) {
      return { cls: 'pic', kids: [picture(pg), pg.src ? srcLine(pg.src, pg.art, pg.url) : null] };
    },
    doc: function (pg) {
      return { cls: 'doc', kids: [
        el('h2', { text: pg.h }),
        pg.before ? el('p', { text: pg.before }) : null,
        picture(pg),
        el('div', { class: 'read' }, [el('p', { class: 'label', text: 'It reads' })].concat(paras(pg.lines))),
        pg.note ? el('p', { class: 'note', text: pg.note }) : null,
        srcLine(pg.src, pg.art, pg.url)
      ] };
    },
    clip: function (pg) {
      var a = artById[pg.art] || {}, kids = [el('h2', { text: pg.h }), pg.before ? el('p', { text: pg.before }) : null];
      if (pg.q) { kids.push(el('blockquote', null, [el('p', { text: pg.q })])); }
      if (a.clip) {
        kids.push(el('figure', { style: 'margin-top:.8rem' }, [el('img', { src: a.clip, loading: 'lazy', decoding: 'async',
          alt: 'Clipping from ' + (a.paper || '') + ', ' + fmtDate(a.date) + (pg.read ? '. The transcription follows.' : '. The words quoted above are in its headline.') })]));
      }
      if (pg.read && a.text && !a.chk) { kids.push(el('div', { class: 'read' }, [el('p', { class: 'label', text: 'The passage reads' }), el('p', { text: a.text })])); }
      if (pg.note) { kids.push(el('p', { class: 'note', text: pg.note })); }
      kids.push(srcLine((a.paper || '').replace(/\s*\(.*\)\s*/, '') + ', ' + fmtDate(a.date) + (a.page ? ', page ' + a.page : '') + '.', pg.art));
      return { cls: 'doc', kids: kids };
    },
    stats: function (pg) {
      var from = pg.from || 1880, to = pg.to || CUTOFF;
      var V = D.executions.filter(function (e) { return e.year >= from && e.year <= to; });
      var sent = V.filter(function (e) { return e.status === 'Yes'; });
      var black = sent.filter(function (e) { return e.race === 'Black'; });
      var white = V.filter(function (e) { return e.race === 'White'; });
      var whiteSent = white.filter(function (e) { return e.status === 'Yes'; });
      return { cls: 'stats', kids: [
        el('h2', { text: pg.h }),
        pg.before ? el('p', { text: pg.before }) : null,
        el('dl', null, [
          el('div', null, [el('dt', { text: String(V.length) }), el('dd', { text: 'people executed by Virginia, ' + from + ' to ' + to })]),
          el('div', null, [el('dt', { text: String(sent.length) }), el('dd', { text: 'bodies sent to the Board or straight to a medical school' })]),
          el('div', null, [el('dt', { text: String(black.length) }), el('dd', { text: 'of those ' + sent.length + ' were Black' })]),
          pg.white ? el('div', null, [el('dt', { text: String(whiteSent.length) }), el('dd', { text: 'of the ' + white.length + ' white people executed in those years were sent' })]) : null
        ]),
        pg.after ? el('p', { text: pg.after }) : null
      ] };
    },
    end: function (pg, file, fi) {
      var leads = pg.eid ? D.articles.filter(function (a) { return a.eid === pg.eid && a.chk && a.chk !== 'excerpt'; }).length : 0;
      var kids = [el('h2', { text: pg.h })].concat(paras(pg.p));
      if (leads) { kids.push(el('p', { text: leads + (leads === 1 ? ' more report is' : ' more reports are') + ' listed for this case and not yet read.' })); }
      var links = el('div', { class: 'links' });
      if (pg.eid) { links.appendChild(el('a', { href: 'index.html#r-' + pg.eid }, [el('span', { class: 'arrow', text: '\u2192 ' }), 'His record, with every source'])); }
      if (FILES[fi + 1]) { links.appendChild(jump(FILES[fi + 1].id, 'Next file: ' + FILES[fi + 1].title)); }
      links.appendChild(jump('contents', 'All files'));
      kids.push(links);
      if (pg.credit) { kids.push(el('p', { class: 'src', style: 'margin-top:1rem', text: pg.credit })); }
      return { cls: 'end', kids: kids };
    }
  };
  function jump(id, label) {
    var b = el('button', { type: 'button' }, [el('span', { class: 'arrow', text: '\u2192 ' }), label]);
    b.addEventListener('click', function () { go(first[id] || 0); });
    return b;
  }

  /* ---------- build the track ---------- */
  var track = document.getElementById('track');
  var pages = [];        /* { file, n, of, label } for every screen */
  var first = { contents: 0 };

  (function contents() {
    var list = el('ol');
    FILES.forEach(function (f, i) {
      var b = el('button', { type: 'button' }, [
        el('span', { class: 'n', text: String(i + 1) }),
        el('span', { class: 't', text: f.title + (f.eid ? ', ' + f.when : '') }),
        el('span', { class: 'd', text: (f.eid ? '' : f.when + ' \u00b7 ') + f.pages.length + ' pages' })
      ]);
      b.addEventListener('click', function () { go(first[f.id]); });
      list.appendChild(el('li', null, [b]));
    });
    var sheet = el('div', { class: 'sheet toc' }, [
      el('span', { class: 'tab', text: 'Case files' }),
      el('p', { class: 'kicker', text: 'From the Gallows to the Dissection Table' }),
      el('h1', { text: 'Case files' }),
      el('p', { class: 'lead', style: 'margin-top:.7rem', text: 'The main site counts everyone. Each file here follows one case, in the words of the newspapers that reported it.' }),
      list,
      PLANNED.length ? el('p', { class: 'soon', text: 'In preparation: ' + PLANNED.join('; ') + '.' }) : null,
      el('p', { class: 'src', text: 'A first draft, December 2026. Research by Kevin Hegg.' })
    ]);
    track.appendChild(el('section', { class: 'pg', id: 'contents', 'aria-label': 'Contents' }, [sheet]));
    pages.push({ file: null, label: 'Case files' });
  }());

  FILES.forEach(function (f, fi) {
    first[f.id] = pages.length;
    f.pages.forEach(function (pg, i) {
      var made = KIND[pg.t](pg, f, fi);
      var sheet = el('div', { class: 'sheet ' + made.cls }, [
        el('span', { class: 'tab', text: 'File ' + (fi + 1) + ' \u00b7 ' + f.title }),
        el('span', { class: 'folio', text: (i + 1) + ' / ' + f.pages.length })
      ].concat(made.kids));
      track.appendChild(el('section', { class: 'pg', 'aria-label': f.title + ', page ' + (i + 1) + ' of ' + f.pages.length }, [sheet]));
      pages.push({ file: f, n: i + 1, of: f.pages.length, label: f.title });
    });
  });

  /* ---------- turning pages ---------- */
  var cur = 0;
  var title = document.getElementById('bar-title'), count = document.getElementById('bar-count');
  var prev = document.getElementById('prev'), next = document.getElementById('next'), fill = document.getElementById('line-fill');
  var more = document.getElementById('more'), sections = track.querySelectorAll('.pg');
  /* a long sheet scrolls inside its own screen: say so until the reader reaches its foot */
  function cue() { var s = sections[cur]; more.hidden = !(s && s.scrollHeight - s.clientHeight - s.scrollTop > 24); }
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(i) {
    cur = i;
    var p = pages[i];
    title.textContent = p.label;
    count.textContent = p.file ? p.n + ' / ' + p.of : '';
    prev.disabled = i === 0; next.disabled = i === pages.length - 1;
    fill.style.width = (pages.length > 1 ? (i / (pages.length - 1)) * 100 : 0) + '%';
    var hash = p.file ? '#' + p.file.id + (p.n > 1 ? '/' + p.n : '') : '';
    try { history.replaceState(null, '', hash || location.pathname + location.search); } catch (err) { /* sandboxed frames may refuse */ }
    document.title = (p.file ? p.label + ' \u00b7 ' : '') + 'Case files';
    cue();
  }
  function go(i, instant) {
    i = Math.max(0, Math.min(pages.length - 1, i));
    track.scrollTo({ left: i * track.clientWidth, behavior: instant || calm ? 'auto' : 'smooth' });
    if (instant || calm) { show(i); }
  }
  var tick = false;
  track.addEventListener('scroll', function () {
    if (tick) { return; }
    tick = true;
    requestAnimationFrame(function () {
      tick = false;
      var i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (i !== cur && pages[i]) { show(i); }
    });
  }, { passive: true });
  prev.addEventListener('click', function () { go(cur - 1); });
  next.addEventListener('click', function () { go(cur + 1); });
  document.getElementById('to-contents').addEventListener('click', function () { go(0); });
  document.addEventListener('keydown', function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) { return; }
    if (ev.key === 'ArrowRight' || ev.key === 'PageDown') { go(cur + 1); ev.preventDefault(); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') { go(cur - 1); ev.preventDefault(); }
    else if (ev.key === 'Home') { go(0); ev.preventDefault(); }
  });
  window.addEventListener('resize', function () { go(cur, true); cue(); });
  Array.prototype.forEach.call(sections, function (s) { s.addEventListener('scroll', cue, { passive: true }); });
  track.addEventListener('load', cue, true);   /* pictures change a sheet's height when they arrive */

  function fromHash() {
    var m = /^#([a-z0-9-]+)(?:\/(\d+))?$/.exec(location.hash || '');
    if (!m || first[m[1]] == null) { return 0; }
    var f = FILES.filter(function (x) { return x.id === m[1]; })[0];
    return first[m[1]] + (f && m[2] ? Math.max(1, Math.min(f.pages.length, +m[2])) - 1 : 0);
  }
  window.addEventListener('hashchange', function () { var i = fromHash(); if (i !== cur) { go(i, true); } });
  var start = fromHash();
  show(start);
  if (start) { requestAnimationFrame(function () { go(start, true); }); }
}());
