// Christmas invite settings
// Change service times, campuses, links and photos here. Nothing else needs editing.

window.CHRISTMAS_INVITE = {

  // Every text invite ends with this link
  christmasUrl: 'https://www.celebration.church/christmas',

  // The directions page that comes with this kit. The Directions link on the page
  // opens it so people can pick Apple Maps, Google Maps or Waze.
  // Leave this alone if directions.html sits in the same folder as this file.
  directionsUrl: new URL('directions.html', document.currentScript.src).href,

  days: {
    '23': 'Wednesday, Dec 23',
    '24': 'Christmas Eve, Dec 24'
  },

  campuses: [
    {
      id: 'georgetown',
      name: 'Georgetown',
      address: '601 Westinghouse Rd, Georgetown, TX 78626',
      services: { '23': ['6 PM', '8 PM'], '24': ['1 PM', '3 PM', '5 PM'] }
    },
    {
      id: 'lake-travis',
      name: 'Lake Travis',
      address: '12600 Hill Country Blvd, Suite R-100, Bee Cave, TX 78738',
      services: { '23': ['6 PM'], '24': ['3 PM', '5 PM'] }
    },
    {
      id: 'central-austin',
      name: 'Central Austin',
      address: '1006 W Koenig Lane, Austin, TX 78756',
      services: { '24': ['3 PM', '5 PM'] }
    },
    {
      id: 'leander-liberty-hill',
      name: 'Leander Liberty Hill',
      address: '13125 W State Highway 29, Liberty Hill, TX 78642',
      services: { '24': ['3 PM', '5 PM'] }
    }
  ],

  // Photos people can pick for the invite image (files in the img folder)
  photos: ['angel', 'hero', 'dance', 'sparkler', 'spin', 'pie']
};
