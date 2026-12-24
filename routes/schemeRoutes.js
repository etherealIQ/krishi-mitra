// Government Schemes route: reads schemes and their documents from MySQL

var db = require('../database/db');

module.exports = function(app) {

    app.get('/api/schemes', function(req, res) {

        var sqlSchemes = "select * from scheme order by scheme_id";

        db.query(sqlSchemes, function(err, schemes) {
            if (err) {
                res.json({ success: false, error: db.errorText(err) });
                return;
            }

            // JOIN through scheme_document: documents needed for each scheme
            var sqlDocuments = "select sd.scheme_id, d.document_name_en, d.document_name_kn " +
                               "from scheme_document sd join document d on sd.document_id = d.document_id " +
                               "order by sd.scheme_id, d.document_id";

            db.query(sqlDocuments, function(err2, documents) {
                if (err2) {
                    res.json({ success: false, error: db.errorText(err2) });
                    return;
                }

                // Put each document inside its scheme
                for (var i = 0; i < schemes.length; i++) {
                    schemes[i].documents = [];

                    for (var j = 0; j < documents.length; j++) {
                        if (documents[j].scheme_id == schemes[i].scheme_id) {
                            schemes[i].documents.push(documents[j]);
                        }
                    }
                }

                res.json({ success: true, schemes: schemes });
            });
        });
    });
};
